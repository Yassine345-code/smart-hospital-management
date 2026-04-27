"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { CreditCard, Save, X, Plus, Trash2, Calculator } from "lucide-react"
import { Badge } from "@/components/ui/badge"

interface LigneFacture {
  id?: number
  description: string
  quantite: number
  prixUnitaire: number
  montantTotal: number
  typePrestation: string
}

interface FactureFormProps {
  facture?: any
  onSave: (facture: any) => void
  onCancel: () => void
}

export function FactureForm({ facture, onSave, onCancel }: FactureFormProps) {
  const [formData, setFormData] = useState({
    numeroFacture: facture?.numeroFacture || "",
    patientId: facture?.patient?.id || "",
    hospitalisationId: facture?.hospitalisation?.id || "",
    dateFacture: facture?.dateFacture ? facture.dateFacture.split("T")[0] : new Date().toISOString().split("T")[0],
    dateEcheance: facture?.dateEcheance ? facture.dateEcheance.split("T")[0] : "",
    statut: facture?.statut || "brouillon",
    typeFacture: facture?.typeFacture || "hospitalisation",
    observations: facture?.observations || "",
  })

  const [lignes, setLignes] = useState<LigneFacture[]>(
    facture?.lignes || [
      {
        description: "",
        quantite: 1,
        prixUnitaire: 0,
        montantTotal: 0,
        typePrestation: "HOSPITALISATION",
      },
    ],
  )

  const [totaux, setTotaux] = useState({
    montantHT: 0,
    tauxTVA: 20,
    montantTVA: 0,
    montantTTC: 0,
  })

  const [patients, setPatients] = useState([])
  const [hospitalisations, setHospitalisations] = useState([])
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    loadPatients()
    loadHospitalisations()
  }, [])

  useEffect(() => {
    calculerTotaux()
  }, [lignes, totaux.tauxTVA])

  const loadPatients = async () => {
    try {
      const response = await fetch("http://localhost:8080/api/patients")
      if (response.ok) {
        const data = await response.json()
        setPatients(data)
      }
    } catch (error) {
      console.error("Erreur lors du chargement des patients:", error)
    }
  }

  const loadHospitalisations = async () => {
    try {
      const response = await fetch("http://localhost:8080/api/hospitalisations")
      if (response.ok) {
        const data = await response.json()
        setHospitalisations(data)
      }
    } catch (error) {
      console.error("Erreur lors du chargement des hospitalisations:", error)
    }
  }

  const calculerTotaux = () => {
    const montantHT = lignes.reduce((total, ligne) => total + ligne.montantTotal, 0)
    const montantTVA = (montantHT * totaux.tauxTVA) / 100
    const montantTTC = montantHT + montantTVA

    setTotaux((prev) => ({
      ...prev,
      montantHT,
      montantTVA,
      montantTTC,
    }))
  }

  const ajouterLigne = () => {
    setLignes([
      ...lignes,
      {
        description: "",
        quantite: 1,
        prixUnitaire: 0,
        montantTotal: 0,
        typePrestation: "HOSPITALISATION",
      },
    ])
  }

  const supprimerLigne = (index: number) => {
    if (lignes.length > 1) {
      setLignes(lignes.filter((_, i) => i !== index))
    }
  }

  const modifierLigne = (index: number, champ: keyof LigneFacture, valeur: any) => {
    const nouvellesLignes = [...lignes]
    nouvellesLignes[index] = { ...nouvellesLignes[index], [champ]: valeur }

    // Recalculer le montant total si quantité ou prix change
    if (champ === "quantite" || champ === "prixUnitaire") {
      nouvellesLignes[index].montantTotal = nouvellesLignes[index].quantite * nouvellesLignes[index].prixUnitaire
    }

    setLignes(nouvellesLignes)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const factureData = {
        ...formData,
        montantHT: totaux.montantHT.toFixed(2),
        tauxTVA: totaux.tauxTVA.toString(),
        montantTVA: totaux.montantTVA.toFixed(2),
        montantTTC: totaux.montantTTC.toFixed(2),
        lignes: lignes.filter((ligne) => ligne.description.trim() !== ""),
      }

      const response = await fetch(`http://localhost:8080/api/factures${facture ? `/${facture.id}` : ""}`, {
        method: facture ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(factureData),
      })

      if (response.ok) {
        const savedFacture = await response.json()
        toast({
          title: "✅ Succès",
          description: `Facture ${facture ? "modifiée" : "créée"} avec succès`,
        })
        onSave(savedFacture)
      } else {
        throw new Error("Erreur lors de la sauvegarde")
      }
    } catch (error) {
      toast({
        title: "❌ Erreur",
        description: "Impossible de sauvegarder la facture",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      {/* Étape 1: Informations générales */}
      <Card>
        <CardHeader className="bg-gradient-to-r from-purple-600 to-pink-600 text-white">
          <CardTitle className="flex items-center space-x-2">
            <CreditCard className="w-5 h-5" />
            <span>Étape 1: Informations générales</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Numéro de facture *</label>
                <Input
                  value={formData.numeroFacture}
                  onChange={(e) => setFormData({ ...formData, numeroFacture: e.target.value })}
                  required
                  placeholder="FAC-2024-001"
                />
              </div>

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
                        {patient.prenom} {patient.nom} - #{patient.id}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Type de facture</label>
                <Select
                  value={formData.typeFacture}
                  onValueChange={(value) => setFormData({ ...formData, typeFacture: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="hospitalisation">Hospitalisation</SelectItem>
                    <SelectItem value="consultation">Consultation</SelectItem>
                    <SelectItem value="urgence">Urgence</SelectItem>
                    <SelectItem value="autre">Autre</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Date facture *</label>
                <Input
                  type="date"
                  value={formData.dateFacture}
                  onChange={(e) => setFormData({ ...formData, dateFacture: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Date échéance</label>
                <Input
                  type="date"
                  value={formData.dateEcheance}
                  onChange={(e) => setFormData({ ...formData, dateEcheance: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Statut</label>
                <Select value={formData.statut} onValueChange={(value) => setFormData({ ...formData, statut: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="brouillon">Brouillon</SelectItem>
                    <SelectItem value="envoyée">Envoyée</SelectItem>
                    <SelectItem value="annulée">Annulée</SelectItem>
                  </SelectContent>
                </Select>
              </div>

            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium mb-2">Hospitalisation liée (optionnel)</label>
              <Select
                value={formData.hospitalisationId}
                onValueChange={(value) => setFormData({ ...formData, hospitalisationId: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner une hospitalisation" />
                </SelectTrigger>
                <SelectContent>
                  {hospitalisations.map((hosp: any) => (
                    <SelectItem key={hosp.id} value={hosp.id.toString()}>
                      Hospitalisation #{hosp.id} - {hosp.patient?.prenom} {hosp.patient?.nom}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Étape 2: Lignes de prestations */}
      <Card>
        <CardHeader className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white">
          <CardTitle className="flex items-center justify-between">
            <span>Étape 2: Lignes de prestations</span>
            <Button type="button" onClick={ajouterLigne} variant="secondary" size="sm">
              <Plus className="w-4 h-4 mr-2" />
              Ajouter une prestation
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="space-y-4">
            {lignes.map((ligne, index) => (
              <div key={index} className="grid grid-cols-1 md:grid-cols-6 gap-4 p-4 border rounded-lg bg-gray-50">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium mb-1">Description *</label>
                  <Input
                    value={ligne.description}
                    onChange={(e) => modifierLigne(index, "description", e.target.value)}
                    placeholder="Ex: Consultation cardiologie"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Quantité</label>
                  <Input
                    type="number"
                    min="1"
                    value={ligne.quantite}
                    onChange={(e) => modifierLigne(index, "quantite", Number.parseInt(e.target.value) || 1)}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Prix unitaire (DH)</label>
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    value={ligne.prixUnitaire}
                    onChange={(e) => modifierLigne(index, "prixUnitaire", Number.parseFloat(e.target.value) || 0)}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Type prestation</label>
                  <Select
                    value={ligne.typePrestation}
                    onValueChange={(value) => modifierLigne(index, "typePrestation", value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="HOSPITALISATION">Hospitalisation</SelectItem>
                      <SelectItem value="CONSULTATION">Consultation</SelectItem>
                      <SelectItem value="MEDICAMENT">Médicament</SelectItem>
                      <SelectItem value="EXAMEN">Examen</SelectItem>
                      <SelectItem value="AUTRE">Autre</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-end space-x-2">
                  <div className="flex-1">
                    <label className="block text-sm font-medium mb-1">Total (DH)</label>
                    <Input value={ligne.montantTotal.toFixed(2)} readOnly className="bg-gray-100 font-semibold" />
                  </div>
                  {lignes.length > 1 && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => supprimerLigne(index)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Étape 3: Totaux automatiques */}
      <Card>
        <CardHeader className="bg-gradient-to-r from-green-600 to-emerald-600 text-white">
          <CardTitle className="flex items-center space-x-2">
            <Calculator className="w-5 h-5" />
            <span>Étape 3: Totaux automatiques</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Montant HT (DH)</label>
              <Input value={totaux.montantHT.toFixed(2)} readOnly className="bg-gray-100 font-semibold text-lg" />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Taux TVA (%)</label>
              <Input
                type="number"
                step="0.01"
                min="0"
                max="100"
                value={totaux.tauxTVA}
                onChange={(e) => setTotaux({ ...totaux, tauxTVA: Number.parseFloat(e.target.value) || 0 })}
                className="font-semibold"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Montant TVA (DH)</label>
              <Input value={totaux.montantTVA.toFixed(2)} readOnly className="bg-gray-100 font-semibold" />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Montant TTC (DH)</label>
              <Input
                value={totaux.montantTTC.toFixed(2)}
                readOnly
                className="bg-green-100 font-bold text-lg text-green-800"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Observations */}
      <Card>
        <CardContent className="p-6">
          <div>
            <label className="block text-sm font-medium mb-2">Observations</label>
            <Textarea
              value={formData.observations}
              onChange={(e) => setFormData({ ...formData, observations: e.target.value })}
              placeholder="Observations particulières..."
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      {/* Étape 4: Validation */}
      <Card>
        <CardContent className="p-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <Badge variant="outline" className="text-lg px-4 py-2">
                Total: {totaux.montantTTC.toFixed(2)}DH TTC
              </Badge>
              <Badge variant={formData.statut === "brouillon" ? "secondary" : "default"}>
                Statut: {formData.statut}
              </Badge>
            </div>

            <div className="flex space-x-3">
              <Button type="button" variant="outline" onClick={onCancel}>
                <X className="w-4 h-4 mr-2" />
                Annuler
              </Button>
              <Button onClick={handleSubmit} disabled={loading} className="bg-gradient-to-r from-green-600 to-blue-600">
                {loading ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                ) : (
                  <Save className="w-4 h-4 mr-2" />
                )}
                {facture ? "Mettre à jour la facture" : "Enregistrer la facture"}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
