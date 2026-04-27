"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { Building2, Save, X } from "lucide-react"

interface ServiceFormProps {
  service?: any
  onSave: (service: any) => void
  onCancel: () => void
}

export function ServiceForm({ service, onSave, onCancel }: ServiceFormProps) {
  const [formData, setFormData] = useState({
    nom: service?.nom || "",
    description: service?.description || "",
    chefServiceId: service?.chefServiceId || "",
    telephone: service?.telephone || "",
    etage: service?.etage || "",
  })

  const [medecins, setMedecins] = useState([])
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    loadMedecins()
  }, [])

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
      const response = await fetch(`http://localhost:8080/api/services${service ? `/${service.id}` : ""}`, {
        method: service ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        const savedService = await response.json()
        toast({
          title: "✅ Succès",
          description: `Service ${service ? "modifié" : "ajouté"} avec succès`,
        })
        onSave(savedService)
      } else {
        throw new Error("Erreur lors de la sauvegarde")
      }
    } catch (error) {
      toast({
        title: "❌ Erreur",
        description: "Impossible de sauvegarder le service",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader className="bg-gradient-to-r from-purple-600 to-violet-600 text-white">
        <CardTitle className="flex items-center space-x-2">
          <Building2 className="w-5 h-5" />
          <span>{service ? "Modifier" : "Nouveau"} Service</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Nom du Service *</label>
            <Input
              value={formData.nom}
              onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
              required
              placeholder="Cardiologie, Urgences..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Description</label>
            <Textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Description du service..."
              rows={3}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Chef de Service</label>
              <Select
                value={formData.chefServiceId}
                onValueChange={(value) => setFormData({ ...formData, chefServiceId: value })}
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
              <label className="block text-sm font-medium mb-2">Étage</label>
              <Input
                type="number"
                value={formData.etage}
                onChange={(e) => setFormData({ ...formData, etage: e.target.value })}
                placeholder="1, 2, 3..."
                min="0"
                max="20"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Téléphone</label>
            <Input
              value={formData.telephone}
              onChange={(e) => setFormData({ ...formData, telephone: e.target.value })}
              placeholder="0523456789"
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
              {service ? "Modifier" : "Ajouter"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
