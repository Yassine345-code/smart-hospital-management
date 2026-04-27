"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { useToast } from "@/hooks/use-toast"
import { Calendar, Save, X } from "lucide-react"

interface RendezVousFormProps {
  rendezVous?: any
  onSave: (rendezVous: any) => void
  onCancel: () => void
}

export function RendezVousForm({ rendezVous, onSave, onCancel }: RendezVousFormProps) {
  const [formData, setFormData] = useState({
    patientId: rendezVous?.patient?.id || "",
    medecinId: rendezVous?.medecin?.id || "",
    dateRdv: rendezVous?.dateRdv ? new Date(rendezVous.dateRdv).toISOString().slice(0, 16) : "",
    dureePrevue: rendezVous?.dureePrevue || "30",
    objet: rendezVous?.objet || "",
    urgence: rendezVous?.urgence || false,
    statut: rendezVous?.statut || "programmé",
    observations: rendezVous?.observations || "",
  })

  const [patients, setPatients] = useState([])
  const [medecins, setMedecins] = useState([])
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    loadPatients()
    loadMedecins()
  }, [])

  const loadPatients = async () => {
    try {
      const response = await fetch("http://localhost:8080/api/data/patients")
      if (response.ok) {
        const data = await response.json()
        setPatients(data)
      }
    } catch (error) {
      console.error("Erreur lors du chargement des patients:", error)
    }
  }

  const loadMedecins = async () => {
    try {
      const response = await fetch("http://localhost:8080/api/medecins")
      if (response.ok) {
        const data = await response.json()
        setMedecins(data)
      }
    } catch (error) {
      console.error("Erreur lors du chargement des médecins:", error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch(`http://localhost:8080/api/rendez-vous${rendezVous ? `/${rendezVous.id}` : ""}`, {
        method: rendezVous ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        const savedRendezVous = await response.json()
        toast({
          title: "✅ Succès",
          description: `Rendez-vous ${rendezVous ? "modifié" : "ajouté"} avec succès`,
        })
        onSave(savedRendezVous)
      } else {
        throw new Error("Erreur lors de la sauvegarde")
      }
    } catch (error) {
      toast({
        title: "❌ Erreur",
        description: "Impossible de sauvegarder le rendez-vous",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="w-full max-w-3xl mx-auto">
      <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
        <CardTitle className="flex items-center space-x-2">
          <Calendar className="w-5 h-5" />
          <span>{rendezVous ? "Modifier" : "Nouveau"} Rendez-vous</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Patient *</label>
              <Select
                value={formData.patientId}
                onValueChange={(value) => setFormData({ ...formData, patientId: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner un patient" />
                </SelectTrigger>
                <SelectContent>
                  {patients.map((patient: any) => (
                    <SelectItem key={patient.id} value={patient.id.toString()}>
                      {patient.prenom} {patient.nom}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Médecin *</label>
              <Select
                value={formData.medecinId}
                onValueChange={(value) => setFormData({ ...formData, medecinId: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner un médecin" />
                </SelectTrigger>
                <SelectContent>
                  {medecins.map((medecin: any) => (
                    <SelectItem key={medecin.id} value={medecin.id.toString()}>
                      Dr. {medecin.prenom} {medecin.nom} - {medecin.specialite}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Date et heure *</label>
              <Input
                type="datetime-local"
                value={formData.dateRdv}
                onChange={(e) => setFormData({ ...formData, dateRdv: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Durée prévue (minutes)</label>
              <Input
                type="number"
                value={formData.dureePrevue}
                onChange={(e) => setFormData({ ...formData, dureePrevue: e.target.value })}
                placeholder="30"
                min="15"
                max="180"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Objet du rendez-vous *</label>
            <Input
              value={formData.objet}
              onChange={(e) => setFormData({ ...formData, objet: e.target.value })}
              required
              placeholder="Consultation, contrôle, urgence..."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Statut</label>
              <Select value={formData.statut} onValueChange={(value) => setFormData({ ...formData, statut: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="programmé">Programmé</SelectItem>
                  <SelectItem value="confirmé">Confirmé</SelectItem>
                  <SelectItem value="en_cours">En cours</SelectItem>
                  <SelectItem value="terminé">Terminé</SelectItem>
                  <SelectItem value="annulé">Annulé</SelectItem>
                  <SelectItem value="reporté">Reporté</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center space-x-2 pt-6">
              <Switch
                checked={formData.urgence}
                onCheckedChange={(checked) => setFormData({ ...formData, urgence: checked })}
              />
              <label className="text-sm font-medium">Rendez-vous urgent</label>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Observations</label>
            <Textarea
              value={formData.observations}
              onChange={(e) => setFormData({ ...formData, observations: e.target.value })}
              placeholder="Observations particulières..."
              rows={3}
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <Button type="button" variant="outline" onClick={onCancel}>
              <X className="w-4 h-4 mr-2" />
              Annuler
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              {rendezVous ? "Modifier" : "Ajouter"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
