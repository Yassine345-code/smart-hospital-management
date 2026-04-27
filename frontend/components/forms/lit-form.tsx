"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { Bed, Save, X } from "lucide-react"

interface LitFormProps {
  lit?: any
  onSave: (lit: any) => void
  onCancel: () => void
}

export function LitForm({ lit, onSave, onCancel }: LitFormProps) {
  const [formData, setFormData] = useState({
    numero: lit?.numero || "",
    chambreId: lit?.chambre?.id || "",
    statut: lit?.statut || "disponible",
    typeLit: lit?.typeLit || "standard",
  })

  const [chambres, setChambres] = useState([])
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    loadChambres()
  }, [])

  const loadChambres = async () => {
    try {
      const response = await fetch("http://localhost:8080/api/chambres")
      if (response.ok) {
        const data = await response.json()
        setChambres(data)
      }
    } catch (error) {
      console.error("Erreur lors du chargement des chambres:", error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch(`http://localhost:8080/api/lits${lit ? `/${lit.id}` : ""}`, {
        method: lit ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        const savedLit = await response.json()
        toast({
          title: "✅ Succès",
          description: `Lit ${lit ? "modifié" : "ajouté"} avec succès`,
        })
        onSave(savedLit)
      } else {
        throw new Error("Erreur lors de la sauvegarde")
      }
    } catch (error) {
      toast({
        title: "❌ Erreur",
        description: "Impossible de sauvegarder le lit",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader className="bg-gradient-to-r from-green-600 to-teal-600 text-white">
        <CardTitle className="flex items-center space-x-2">
          <Bed className="w-5 h-5" />
          <span>{lit ? "Modifier" : "Nouveau"} Lit</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Numéro de lit *</label>
              <Input
                value={formData.numero}
                onChange={(e) => setFormData({ ...formData, numero: e.target.value })}
                required
                placeholder="A01, B02..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Chambre *</label>
              <Select
                value={formData.chambreId}
                onValueChange={(value) => setFormData({ ...formData, chambreId: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner une chambre" />
                </SelectTrigger>
                <SelectContent>
                  {chambres.map((chambre: any) => (
                    <SelectItem key={chambre.id} value={chambre.id.toString()}>
                      Chambre {chambre.numeroChambre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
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
                  <SelectItem value="disponible">Disponible</SelectItem>
                  <SelectItem value="occupé">Occupé</SelectItem>
                  <SelectItem value="maintenance">Maintenance</SelectItem>
                  <SelectItem value="nettoyage">Nettoyage</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Type de lit</label>
              <Select value={formData.typeLit} onValueChange={(value) => setFormData({ ...formData, typeLit: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="standard">Standard</SelectItem>
                  <SelectItem value="électrique">Électrique</SelectItem>
                  <SelectItem value="soins_intensifs">Soins intensifs</SelectItem>
                </SelectContent>
              </Select>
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
              {lit ? "Modifier" : "Ajouter"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
