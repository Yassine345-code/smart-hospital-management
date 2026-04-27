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
import { Building2, Save, X } from "lucide-react"

interface HospitalisationFormProps {
  hospitalisation?: any
  onSave: (hospitalisation: any) => void
  onCancel: () => void
}

export function HospitalisationForm({ hospitalisation, onSave, onCancel }: HospitalisationFormProps) {
  const [formData, setFormData] = useState({
    patientId: hospitalisation?.patient?.id || "",
    medecinId: hospitalisation?.medecin?.id || "",
    litId: hospitalisation?.lit?.id || "",
    dateAdmission: hospitalisation?.dateAdmission
      ? new Date(hospitalisation.dateAdmission).toISOString().slice(0, 16)
      : "",
    dateSortiePrevue: hospitalisation?.dateSortiePrevue || "",
    dateSortieReelle: hospitalisation?.dateSortieReelle
      ? new Date(hospitalisation.dateSortieReelle).toISOString().slice(0, 16)
      : "",
    motifAdmission: hospitalisation?.motifAdmission || "",
    diagnostic: hospitalisation?.diagnostic || "",
    traitement: hospitalisation?.traitement || "",
    statut: hospitalisation?.statut || "en_cours",
    urgence: hospitalisation?.urgence || false,
    observations: hospitalisation?.observations || "",
  })

  const [patients, setPatients] = useState([])
  const [medecins, setMedecins] = useState([])
  const [lits, setLits] = useState([])
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    loadPatients()
    loadMedecins()
    loadLits()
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

  const loadLits = async () => {
    try {
      const response = await fetch("http://localhost:8080/api/lits/disponibles")
      if (response.ok) {
        const data = await response.json()
        setLits(data)
      }
    } catch (error) {
      console.error("Erreur lors du chargement des lits:", error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch(
        `http://localhost:8080/api/hospitalisations${hospitalisation ? `/${hospitalisation.id}` : ""}`,
        {
          method: hospitalisation ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        },
      )

      if (response.ok) {
        const savedHospitalisation = await response.json()
        toast({
          title: "✅ Succès",
          description: `Hospitalisation ${hospitalisation ? "modifiée" : "ajoutée"} avec succès`,
        })
        onSave(savedHospitalisation)
      } else {
        throw new Error("Erreur lors de la sauvegarde")
      }
    } catch (error) {
      toast({
        title: "❌ Erreur",
        description: "Impossible de sauvegarder l'hospitalisation",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="w-full max-w-3xl mx-auto">
      <CardHeader className="bg-gradient-to-r from-orange-600 to-red-600 text-white">
        <CardTitle className="flex items-center space-x-2">
          <Building2 className="w-5 h-5" />
          <span>{hospitalisation ? "Modifier" : "Nouvelle"} Hospitalisation</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                      Dr. {medecin.prenom} {medecin.nom}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Lit *</label>
              <Select value={formData.litId} onValueChange={(value) => setFormData({ ...formData, litId: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner un lit" />
                </SelectTrigger>
                <SelectContent>
                  {lits.map((lit: any) => (
                    <SelectItem key={lit.id} value={lit.id.toString()}>
                      Lit {lit.numero}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Date d'admission *</label>
              <Input
                type="datetime-local"
                value={formData.dateAdmission}
                onChange={(e) => setFormData({ ...formData, dateAdmission: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Date sortie prévue</label>
              <Input
                type="date"
                value={formData.dateSortiePrevue}
                onChange={(e) => setFormData({ ...formData, dateSortiePrevue: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Date sortie réelle</label>
              <Input
                type="datetime-local"
                value={formData.dateSortieReelle}
                onChange={(e) => setFormData({ ...formData, dateSortieReelle: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Motif d'admission *</label>
            <Textarea
              value={formData.motifAdmission}
              onChange={(e) => setFormData({ ...formData, motifAdmission: e.target.value })}
              required
              placeholder="Raison de l'hospitalisation..."
              rows={2}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Diagnostic</label>
              <Textarea
                value={formData.diagnostic}
                onChange={(e) => setFormData({ ...formData, diagnostic: e.target.value })}
                placeholder="Diagnostic médical..."
                rows={3}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Traitement</label>
              <Textarea
                value={formData.traitement}
                onChange={(e) => setFormData({ ...formData, traitement: e.target.value })}
                placeholder="Traitement prescrit..."
                rows={3}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Statut</label>
              <Select value={formData.statut} onValueChange={(value) => setFormData({ ...formData, statut: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en_cours">En cours</SelectItem>
                  <SelectItem value="sortie">Sortie</SelectItem>
                  <SelectItem value="transfert">Transfert</SelectItem>
                  <SelectItem value="décès">Décès</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center space-x-2 pt-6">
              <Switch
                checked={formData.urgence}
                onCheckedChange={(checked) => setFormData({ ...formData, urgence: checked })}
              />
              <label className="text-sm font-medium">Urgence</label>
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
              {hospitalisation ? "Modifier" : "Ajouter"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
