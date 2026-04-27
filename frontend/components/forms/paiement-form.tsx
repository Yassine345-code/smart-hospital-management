"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { DollarSign, Save, X } from "lucide-react"

interface PaiementFormProps {
  paiement?: any
  onSave: (paiement: any) => void
  onCancel: () => void
}

export function PaiementForm({ paiement, onSave, onCancel }: PaiementFormProps) {
  const [formData, setFormData] = useState({
    factureId: paiement?.facture?.id || "",
    montantPaye: paiement?.montantPaye || "",
    datePaiement: paiement?.datePaiement ? paiement.datePaiement.split("T")[0] : "",
    modePaiement: paiement?.modePaiement || "carte",
    referencePaiement: paiement?.referencePaiement || "",
    statut: paiement?.statut || "validé",
    observations: paiement?.observations || "",
  })

  const [factures, setFactures] = useState([])
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    loadFactures()
  }, [])

  const loadFactures = async () => {
    try {
      const response = await fetch("http://localhost:8080/api/data/factures")
      if (response.ok) {
        const data = await response.json()
        setFactures(data)
      }
    } catch (error) {
      console.error("Erreur lors du chargement des factures:", error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch(`http://localhost:8080/api/paiements${paiement ? `/${paiement.id}` : ""}`, {
        method: paiement ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        const savedPaiement = await response.json()
        toast({
          title: "✅ Succès",
          description: `Paiement ${paiement ? "modifié" : "ajouté"} avec succès`,
        })
        onSave(savedPaiement)
      } else {
        throw new Error("Erreur lors de la sauvegarde")
      }
    } catch (error) {
      toast({
        title: "❌ Erreur",
        description: "Impossible de sauvegarder le paiement",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader className="bg-gradient-to-r from-green-600 to-emerald-600 text-white">
        <CardTitle className="flex items-center space-x-2">
          <DollarSign className="w-5 h-5" />
          <span>{paiement ? "Modifier" : "Nouveau"} Paiement</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Facture *</label>
            <Select
              value={formData.factureId}
              onValueChange={(value) => setFormData({ ...formData, factureId: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Sélectionner une facture" />
              </SelectTrigger>
              <SelectContent>
                {factures.map((facture: any) => (
                  <SelectItem key={facture.id} value={facture.id.toString()}>
                    {facture.numeroFacture} - {facture.montantTTC}DH ({facture.patient?.prenom} {facture.patient?.nom})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Montant payé (DH) *</label>
              <Input
                type="number"
                step="0.01"
                value={formData.montantPaye}
                onChange={(e) => setFormData({ ...formData, montantPaye: e.target.value })}
                required
                placeholder="1200.00"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Date de paiement *</label>
              <Input
                type="date"
                value={formData.datePaiement}
                onChange={(e) => setFormData({ ...formData, datePaiement: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Mode de paiement</label>
              <Select
                value={formData.modePaiement}
                onValueChange={(value) => setFormData({ ...formData, modePaiement: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="espèces">Espèces</SelectItem>
                  <SelectItem value="carte">Carte bancaire</SelectItem>
                  <SelectItem value="virement">Virement</SelectItem>
                  <SelectItem value="assurance">Assurance</SelectItem>
                  <SelectItem value="chèque">Chèque</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Statut</label>
              <Select value={formData.statut} onValueChange={(value) => setFormData({ ...formData, statut: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="validé">Validé</SelectItem>
                  <SelectItem value="en_attente">En attente</SelectItem>
                  <SelectItem value="rejeté">Rejeté</SelectItem>
                  <SelectItem value="remboursé">Remboursé</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Référence de paiement</label>
            <Input
              value={formData.referencePaiement}
              onChange={(e) => setFormData({ ...formData, referencePaiement: e.target.value })}
              placeholder="REF-PAY-2024-001"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Observations</label>
            <Textarea
              value={formData.observations}
              onChange={(e) => setFormData({ ...formData, observations: e.target.value })}
              placeholder="Observations sur le paiement..."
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
              {paiement ? "Modifier" : "Ajouter"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
