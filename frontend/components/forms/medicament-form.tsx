"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"
import { Package, Save, X } from "lucide-react"

interface MedicamentFormProps {
  medicament?: any
  onSave: (medicament: any) => void
  onCancel: () => void
}

export function MedicamentForm({ medicament, onSave, onCancel }: MedicamentFormProps) {
  const [formData, setFormData] = useState({
    nom: medicament?.nom || "",
    stock: medicament?.stock || "",
    prixUnitaire: medicament?.prixUnitaire || "",
    seuilAlerte: medicament?.seuilAlerte || "10",
    dateExpiration: medicament?.dateExpiration ? medicament.dateExpiration.split("T")[0] : "",
    fournisseur: medicament?.fournisseur || "",
  })

  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch(`http://localhost:8080/api/medicaments${medicament ? `/${medicament.id}` : ""}`, {
        method: medicament ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        const savedMedicament = await response.json()
        toast({
          title: "✅ Succès",
          description: `Médicament ${medicament ? "modifié" : "ajouté"} avec succès`,
        })
        onSave(savedMedicament)
      } else {
        throw new Error("Erreur lors de la sauvegarde")
      }
    } catch (error) {
      toast({
        title: "❌ Erreur",
        description: "Impossible de sauvegarder le médicament",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader className="bg-gradient-to-r from-pink-600 to-rose-600 text-white">
        <CardTitle className="flex items-center space-x-2">
          <Package className="w-5 h-5" />
          <span>{medicament ? "Modifier" : "Nouveau"} Médicament</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Nom du médicament *</label>
            <Input
              value={formData.nom}
              onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
              required
              placeholder="Paracétamol, Aspirine..."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Stock actuel *</label>
              <Input
                type="number"
                value={formData.stock}
                onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                required
                placeholder="100"
                min="0"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Prix unitaire (€)</label>
              <Input
                type="number"
                step="0.01"
                value={formData.prixUnitaire}
                onChange={(e) => setFormData({ ...formData, prixUnitaire: e.target.value })}
                placeholder="5.50"
                min="0"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Seuil d'alerte</label>
              <Input
                type="number"
                value={formData.seuilAlerte}
                onChange={(e) => setFormData({ ...formData, seuilAlerte: e.target.value })}
                placeholder="10"
                min="0"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Date d'expiration</label>
              <Input
                type="date"
                value={formData.dateExpiration}
                onChange={(e) => setFormData({ ...formData, dateExpiration: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Fournisseur</label>
              <Input
                value={formData.fournisseur}
                onChange={(e) => setFormData({ ...formData, fournisseur: e.target.value })}
                placeholder="Laboratoire XYZ"
              />
            </div>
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
              {medicament ? "Modifier" : "Ajouter"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
