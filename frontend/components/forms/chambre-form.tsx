"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { Bed, Save, X } from "lucide-react"

interface ChambreFormProps {
  chambre?: any
  onSave: (chambre: any) => void
  onCancel: () => void
}

export function ChambreForm({ chambre, onSave, onCancel }: ChambreFormProps) {
  const [formData, setFormData] = useState({
    numeroChambre: chambre?.numeroChambre || "",
    serviceId: chambre?.service?.id || "",
    type: chambre?.type || "simple",
    prixParJour: chambre?.prixParJour || "",
    statut: chambre?.statut || "disponible",
    equipements: chambre?.equipements || "",
  })

  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    loadServices()
  }, [])

  const loadServices = async () => {
    try {
      const response = await fetch("http://localhost:8080/api/services")
      if (response.ok) {
        const data = await response.json()
        setServices(data)
      }
    } catch (error) {
      console.error("Erreur lors du chargement des services:", error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch(`http://localhost:8080/api/chambres${chambre ? `/${chambre.id}` : ""}`, {
        method: chambre ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        const savedChambre = await response.json()
        toast({
          title: "✅ Succès",
          description: `Chambre ${chambre ? "modifiée" : "ajoutée"} avec succès`,
        })
        onSave(savedChambre)
      } else {
        throw new Error("Erreur lors de la sauvegarde")
      }
    } catch (error) {
      toast({
        title: "❌ Erreur",
        description: "Impossible de sauvegarder la chambre",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
        <CardTitle className="flex items-center space-x-2">
          <Bed className="w-5 h-5" />
          <span>{chambre ? "Modifier" : "Nouvelle"} Chambre</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Numéro de chambre *</label>
              <Input
                value={formData.numeroChambre}
                onChange={(e) => setFormData({ ...formData, numeroChambre: e.target.value })}
                required
                placeholder="101, 102..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Service *</label>
              <Select
                value={formData.serviceId}
                onValueChange={(value) => setFormData({ ...formData, serviceId: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner un service" />
                </SelectTrigger>
                <SelectContent>
                  {services.map((service: any) => (
                    <SelectItem key={service.id} value={service.id.toString()}>
                      {service.nom}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Type de chambre</label>
              <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="simple">Simple</SelectItem>
                  <SelectItem value="double">Double</SelectItem>
                  <SelectItem value="vip">VIP</SelectItem>
                  <SelectItem value="soins_intensifs">Soins intensifs</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Prix par jour (€)</label>
              <Input
                type="number"
                step="0.01"
                value={formData.prixParJour}
                onChange={(e) => setFormData({ ...formData, prixParJour: e.target.value })}
                placeholder="150.00"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Statut</label>
            <Select value={formData.statut} onValueChange={(value) => setFormData({ ...formData, statut: value })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="disponible">Disponible</SelectItem>
                <SelectItem value="occupée">Occupée</SelectItem>
                <SelectItem value="maintenance">Maintenance</SelectItem>
                <SelectItem value="nettoyage">Nettoyage</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Équipements</label>
            <Textarea
              value={formData.equipements}
              onChange={(e) => setFormData({ ...formData, equipements: e.target.value })}
              placeholder="TV, climatisation, salle de bain privée..."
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
              {chambre ? "Modifier" : "Ajouter"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
