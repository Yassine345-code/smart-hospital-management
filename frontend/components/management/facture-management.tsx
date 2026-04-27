"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { Edit, Trash2, AlertTriangle, ChevronDown, ChevronUp } from "lucide-react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

interface FactureManagementProps {
  factures: any[]
  onEdit: (facture: any) => void
  onDelete: (id: number) => void
  loading: boolean
}

export function FactureManagement({ factures, onEdit, onDelete, loading }: FactureManagementProps) {
  const { toast } = useToast()
  const [expanded, setExpanded] = useState<number | null>(null)
  const [lignesFactures, setLignesFactures] = useState<Record<string, any[]>>({})
  

  // Fonction pour charger les lignes d'une facture
  const loadLignes = async (factureId: number) => {
    const key = factureId.toString()
    if (lignesFactures[key]) return // déjà chargé

    try {
      const res = await fetch(`http://localhost:8080/api/factures/${factureId}/lignes`)
      if (res.ok) {
        const data = await res.json()
        setLignesFactures(prev => ({ ...prev, [key]: data }))
      } else {
        toast({
          title: "❌ Erreur",
          description: "Impossible de charger les lignes de la facture",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "❌ Erreur",
        description: "Impossible de charger les lignes de la facture",
        variant: "destructive",
      })
    }
  }

  if (loading) {
    return <div className="text-center py-8">Chargement des factures...</div>
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {factures.map((facture: any) => (
        <Card key={facture.id} className="overflow-hidden rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 bg-white">
          
          {/* Header */}
          <div className="bg-gradient-to-r from-amber-600 to-yellow-500 p-4 flex items-center text-white">
            <div>
              <h3 className="text-lg font-semibold">{facture.numeroFacture}</h3>
              <p className="text-xs opacity-80">
                {facture.typeFacture} – {facture.patient?.nomComplet}
              </p>
            </div>
            <div className="ml-auto">
              <Badge
                className={`${
                  facture.statut === "payée"
                    ? "bg-green-500"
                    : facture.statut === "en_retard"
                    ? "bg-red-500"
                    : facture.statut === "annulée"
                    ? "bg-gray-500"
                    : "bg-yellow-500"
                } text-white`}
              >
                {facture.statut}
              </Badge>
            </div>
          </div>

          {/* Body */}
          <CardContent className="p-4 text-sm space-y-2">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p><span className="text-gray-500">📅 Facture :</span> {new Date(facture.dateFacture).toLocaleDateString()}</p>
                <p><span className="text-gray-500">📅 Échéance :</span> {new Date(facture.dateEcheance).toLocaleDateString()}</p>
              </div>
              <div>
                <p><span className="text-gray-500">💰 HT :</span> {facture.montantHT} DH</p>
                <p><span className="text-gray-500">TVA :</span> {facture.montantTVA} DH ({facture.tauxTVA}%)</p>
                <p className="font-semibold"><span className="text-gray-500">Total TTC :</span> {facture.montantTTC} DH</p>
              </div>
            </div>
            <div className="pt-2">
              <p><span className="text-gray-500">✅ Payé :</span> {facture.montantPaye} DH</p>
              <p className={facture.montantRestant > 0 ? "text-red-600 font-semibold" : "text-green-600"}>
                <span className="text-gray-500">💳 Restant :</span> {facture.montantRestant} DH
              </p>
            </div>

            {/* Bouton Voir/Masquer lignes */}
            <div className="mt-3">
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setExpanded(expanded === facture.id ? null : facture.id)
                  loadLignes(facture.id)
                }}
              >
                {expanded === facture.id ? (
                  <>
                    <ChevronUp className="w-4 h-4 mr-1" /> Masquer les lignes
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-4 h-4 mr-1" /> Voir prestations
                  </>
                )}
              </Button>

              {expanded === facture.id && lignesFactures[facture.id.toString()] && (
                <ul className="mt-2 space-y-1 pl-4 border-l-2 border-amber-400">
                  {lignesFactures[facture.id.toString()].map((ligne: any, idx: number) => (
                    <li key={idx} className="text-sm text-gray-700">
                      • {ligne.description} — {ligne.quantite} × {ligne.prixUnitaire} DH
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </CardContent>

          {/* Footer avec boutons Modifier / Supprimer */}
          <CardFooter className="p-4 bg-gray-50 flex justify-end gap-2">
            <Button size="sm" variant="outline" onClick={() => onEdit(facture)}>
              <Edit className="w-4 h-4 mr-1" /> Modifier
            </Button>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button size="sm" variant="outline" className="text-red-600 border-red-300">
                  <Trash2 className="w-4 h-4 mr-1" /> Supprimer
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle className="flex items-center space-x-2">
                    <AlertTriangle className="w-5 h-5 text-red-600" />
                    <span>Supprimer définitivement</span>
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    ⚠️ <strong>Attention !</strong> Cette action supprimera définitivement la facture et toutes ses lignes de prestations. Cette action est irréversible.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Annuler</AlertDialogCancel>
                  <AlertDialogAction onClick={() => onDelete(facture.id)} className="bg-red-600 hover:bg-red-700">
                    Supprimer
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
            <Button size="sm" className="bg-blue-600 text-white"
              onClick={() => printFacture(facture, lignesFactures[facture.id.toString()] || [])}
            >
              🖨️ Imprimer
            </Button>

          </CardFooter>
        </Card>
      ))}
    </div>
  )
}
// Fonction d'impression
function printFacture(facture: any, lignes: any[]) {
  const logoUrl = `${window.location.origin}/hopital-logo.jpg`

  const lignesHtml = lignes.map(
    (l: any) => `
      <tr>
        <td>${l.description}</td>
        <td style="text-align:center;">${l.quantite}</td>
        <td style="text-align:right;">${l.prixUnitaire.toFixed(2)} DH</td>
        <td style="text-align:right;">${(l.quantite * l.prixUnitaire).toFixed(2)} DH</td>
      </tr>
    `
  ).join("")

  const content = `
    <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; }
          .header { text-align: center; }
          .logo { max-height: 80px; margin-bottom: 10px; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { border: 1px solid #ccc; padding: 8px; }
          th { background: #f4f4f4; }
          .footer { margin-top: 50px; display: flex; justify-content: space-between; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="header">
          <img src="${logoUrl}" class="logo" />
          <h2>Hôpital Sidi Saïd – Meknès</h2>
          <h3>Facture N° ${facture.numeroFacture}</h3>
        </div>

        <p><b>Patient :</b> ${facture.patient?.nomComplet || ""}</p>
        <p><b>Date :</b> ${new Date(facture.dateFacture).toLocaleDateString()}</p>

        <table>
          <thead>
            <tr>
              <th>Description</th>
              <th>Qté</th>
              <th>PU (DH)</th>
              <th>Total (DH)</th>
            </tr>
          </thead>
          <tbody>
            ${lignesHtml}
          </tbody>
        </table>

        <div style="margin-top:20px; text-align:right;">
          <p><b>Montant HT :</b> ${facture.montantHT.toFixed(2)} DH</p>
          <p><b>TVA (${facture.tauxTVA}%) :</b> ${facture.montantTVA.toFixed(2)} DH</p>
          <p><b>Total TTC :</b> ${facture.montantTTC.toFixed(2)} DH</p>
          <p><b>Payé :</b> ${facture.montantPaye.toFixed(2)} DH</p>
          <p><b>Restant :</b> ${facture.montantRestant.toFixed(2)} DH</p>
        </div>

        <div class="footer">
          <div>👤 Patient</div>
          <div>👨‍⚕️ Personnel hospitalier<br/>Signature & Cachet</div>
        </div>
      </body>
    </html>
  `

  const printWindow = window.open("", "_blank")
  if (printWindow) {
    printWindow.document.write(content)
    printWindow.document.close()
    printWindow.onload = () => {
      setTimeout(() => printWindow.print(), 500) // délai pour charger le logo
    }
  }
}

