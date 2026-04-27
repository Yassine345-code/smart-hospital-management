"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { FactureManagement } from "./facture-management"
import {
  UserPlus,
  Stethoscope,
  Building2,
  Calendar,
  Package,
  Plus,
  Edit,
  Trash2,
  Search,
  Bed,
  CreditCard,
  DollarSign,
} from "lucide-react"
import { PatientForm } from "@/components/forms/patient-form"
import { MedecinForm } from "@/components/forms/medecin-form"
import { ServiceForm } from "@/components/forms/service-form"
import { RendezVousForm } from "@/components/forms/rendez-vous-form"
import { HospitalisationForm } from "@/components/forms/hospitalisation-form"
import { MedicamentForm } from "@/components/forms/medicament-form"
import { ChambreForm } from "@/components/forms/chambre-form"
import { LitForm } from "@/components/forms/lit-form"
import { FactureForm } from "@/components/forms/facture-form"
import { PaiementForm } from "@/components/forms/paiement-form"
import { Input } from "@/components/ui/input"

interface ManagementTabsProps {
  currentUser: any
}

export function ManagementTabs({ currentUser }: ManagementTabsProps) {
  const [activeTab, setActiveTab] = useState("patients")
  const [showForm, setShowForm] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [searchTerm, setSearchTerm] = useState("")

  // États pour les données
  const [patients, setPatients] = useState([])
  const [medecins, setMedecins] = useState([])
  const [services, setServices] = useState([])
  const [rendezVous, setRendezVous] = useState([])
  const [hospitalisations, setHospitalisations] = useState([])
  const [medicaments, setMedicaments] = useState([])
  const [chambres, setChambres] = useState([])
  const [lits, setLits] = useState([])
  const [factures, setFactures] = useState([])
  const [paiements, setPaiements] = useState([])

  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    loadData()
  }, [activeTab])

  const loadData = async () => {
    setLoading(true)
    try {
      switch (activeTab) {
        case "patients":
          await loadPatients()
          break
        case "medecins":
          await loadMedecins()
          break
        case "services":
          await loadServices()
          break
        case "rendez-vous":
          await loadRendezVous()
          break
        case "hospitalisations":
          await loadHospitalisations()
          break
        case "medicaments":
          await loadMedicaments()
          break
        case "chambres":
          await loadChambres()
          break
        case "lits":
          await loadLits()
          break
        case "factures":
          await loadFactures()
          break
        case "paiements":
          await loadPaiements()
          break
      }
    } catch (error) {
      toast({
        title: "❌ Erreur",
        description: "Impossible de charger les données",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const loadPatients = async () => {
    const response = await fetch("http://localhost:8080/api/patients")
    if (response.ok) {
      const data = await response.json()
      setPatients(data)
    }
  }

  const loadMedecins = async () => {
    const response = await fetch("http://localhost:8080/api/medecins")
    if (response.ok) {
      const data = await response.json()
      setMedecins(data)
    }
  }

  const loadServices = async () => {
    const response = await fetch("http://localhost:8080/api/services")
    if (response.ok) {
      const data = await response.json()
      setServices(data)
    }
  }

  const loadRendezVous = async () => {
    const response = await fetch("http://localhost:8080/api/rendez-vous")
    if (response.ok) {
      const data = await response.json()
      setRendezVous(data)
    }
  }

  const loadHospitalisations = async () => {
    const response = await fetch("http://localhost:8080/api/hospitalisations")
    if (response.ok) {
      const data = await response.json()
      setHospitalisations(data)
    }
  }

  const loadMedicaments = async () => {
    const response = await fetch("http://localhost:8080/api/medicaments")
    if (response.ok) {
      const data = await response.json()
      setMedicaments(data)
    }
  }

  const loadChambres = async () => {
    const response = await fetch("http://localhost:8080/api/chambres")
    if (response.ok) {
      const data = await response.json()
      setChambres(data)
    }
  }

  const loadLits = async () => {
    const response = await fetch("http://localhost:8080/api/lits")
    if (response.ok) {
      const data = await response.json()
      setLits(data)
    }
  }

  const loadFactures = async () => {
    const response = await fetch("http://localhost:8080/api/factures")
    if (response.ok) {
      const data = await response.json()
      setFactures(data)
    }
  }

  const loadPaiements = async () => {
    const response = await fetch("http://localhost:8080/api/paiements")
    if (response.ok) {
      const data = await response.json()
      setPaiements(data)
    }
  }

  const handleAdd = () => {
    setEditingItem(null)
    setShowForm(true)
  }

  const handleEdit = (item: any) => {
    setEditingItem(item)
    setShowForm(true)
  }

  const handleDelete = async (id: number, type: string) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer cet élément ?")) return

    try {
      const response = await fetch(`http://localhost:8080/api/${type}/${id}`, {
        method: "DELETE",
      })

      if (response.ok) {
        toast({
          title: "✅ Succès",
          description: "Élément supprimé avec succès",
        })
        loadData()
      } else {
        throw new Error("Erreur lors de la suppression")
      }
    } catch (error) {
      toast({
        title: "❌ Erreur",
        description: "Impossible de supprimer l'élément",
        variant: "destructive",
      })
    }
  }

  const handleSave = (item: any) => {
    setShowForm(false)
    setEditingItem(null)
    loadData()
  }

  const handleCancel = () => {
    setShowForm(false)
    setEditingItem(null)
  }

  const filterData = (data: any[], searchFields: string[]) => {
    if (!searchTerm) return data
    return data.filter((item) =>
      searchFields.some((field) => {
        const value = field.split(".").reduce((obj, key) => obj?.[key], item)
        return value?.toString().toLowerCase().includes(searchTerm.toLowerCase())
      }),
    )
  }

  if (showForm) {
    switch (activeTab) {
      case "patients":
        return <PatientForm patient={editingItem} onSave={handleSave} onCancel={handleCancel} />
      case "medecins":
        return <MedecinForm medecin={editingItem} onSave={handleSave} onCancel={handleCancel} />
      case "services":
        return <ServiceForm service={editingItem} onSave={handleSave} onCancel={handleCancel} />
      case "rendez-vous":
        return <RendezVousForm rendezVous={editingItem} onSave={handleSave} onCancel={handleCancel} />
      case "hospitalisations":
        return <HospitalisationForm hospitalisation={editingItem} onSave={handleSave} onCancel={handleCancel} />
      case "medicaments":
        return <MedicamentForm medicament={editingItem} onSave={handleSave} onCancel={handleCancel} />
      case "chambres":
        return <ChambreForm chambre={editingItem} onSave={handleSave} onCancel={handleCancel} />
      case "lits":
        return <LitForm lit={editingItem} onSave={handleSave} onCancel={handleCancel} />
      case "factures":
        return <FactureForm facture={editingItem} onSave={handleSave} onCancel={handleCancel} />
      case "paiements":
        return <PaiementForm paiement={editingItem} onSave={handleSave} onCancel={handleCancel} />
    }
  }

  return (
    <div className="space-y-6">
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5 lg:grid-cols-10 bg-white/50 backdrop-blur-sm rounded-xl p-1">
          <TabsTrigger
            value="patients"
            className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-md"
          >
            <UserPlus className="w-4 h-4 mr-2" />
            Patients
          </TabsTrigger>
          <TabsTrigger
            value="medecins"
            className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-md"
          >
            <Stethoscope className="w-4 h-4 mr-2" />
            Médecins
          </TabsTrigger>
          <TabsTrigger
            value="services"
            className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-md"
          >
            <Building2 className="w-4 h-4 mr-2" />
            Services
          </TabsTrigger>
          <TabsTrigger
            value="rendez-vous"
            className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-md"
          >
            <Calendar className="w-4 h-4 mr-2" />
            RDV
          </TabsTrigger>
          <TabsTrigger
            value="hospitalisations"
            className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-md"
          >
            <Building2 className="w-4 h-4 mr-2" />
            Hospitalisation
          </TabsTrigger>
          <TabsTrigger
            value="medicaments"
            className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-md"
          >
            <Package className="w-4 h-4 mr-2" />
            Pharmacie
          </TabsTrigger>
          <TabsTrigger
            value="chambres"
            className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-md"
          >
            <Bed className="w-4 h-4 mr-2" />
            Chambres
          </TabsTrigger>
          <TabsTrigger value="lits" className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-md">
            <Bed className="w-4 h-4 mr-2" />
            Lits
          </TabsTrigger>
          <TabsTrigger
            value="factures"
            className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-md"
          >
            <CreditCard className="w-4 h-4 mr-2" />
            Factures
          </TabsTrigger>
          <TabsTrigger
            value="paiements"
            className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-md"
          >
            <DollarSign className="w-4 h-4 mr-2" />
            Paiements
          </TabsTrigger>
        </TabsList>

        {/* Header avec recherche et bouton ajouter */}
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Rechercher..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-64"
              />
            </div>
          </div>
          <Button onClick={handleAdd} className="bg-gradient-to-r from-blue-600 to-purple-600">
            <Plus className="w-4 h-4 mr-2" />
            Ajouter
          </Button>
        </div>

        <TabsContent value="patients">
          <PatientsManagement
            patients={filterData(patients, ["nom", "prenom", "telephone"])}
            onEdit={handleEdit}
            onDelete={(id: number) => handleDelete(id, "patients")}
            loading={loading}
          />
        </TabsContent>

        <TabsContent value="medecins">
          <MedecinsManagement
            medecins={filterData(medecins, ["nom", "prenom", "specialite"])}
            onEdit={handleEdit}
            onDelete={(id: number) => handleDelete(id, "medecins")}
            loading={loading}
          />
        </TabsContent>

        <TabsContent value="services">
          <ServicesManagement
            services={filterData(services, ["nom", "description"])}
            onEdit={handleEdit}
            onDelete={(id: number) => handleDelete(id, "services")}
            loading={loading}
          />
        </TabsContent>

        <TabsContent value="rendez-vous">
          <RendezVousManagement
            rendezVous={filterData(rendezVous, ["patient.nom", "medecin.nom", "objet"])}
            onEdit={handleEdit}
            onDelete={(id: number) => handleDelete(id, "rendez-vous")}
            loading={loading}
          />
        </TabsContent>

        <TabsContent value="hospitalisations">
          <HospitalisationsManagement
            hospitalisations={filterData(hospitalisations, ["patient.nom", "medecin.nom", "motifAdmission"])}
            onEdit={handleEdit}
            onDelete={(id: number) => handleDelete(id, "hospitalisations")}
            loading={loading}
          />
        </TabsContent>

        <TabsContent value="medicaments">
          <MedicamentsManagement
            medicaments={filterData(medicaments, ["nom", "fournisseur"])}
            onEdit={handleEdit}
            onDelete={(id: number) => handleDelete(id, "medicaments")}
            loading={loading}
          />
        </TabsContent>

        <TabsContent value="chambres">
          <ChambresManagement
            chambres={filterData(chambres, ["numeroChambre", "type"])}
            onEdit={handleEdit}
            onDelete={(id: number) => handleDelete(id, "chambres")}
            loading={loading}
          />
        </TabsContent>

        <TabsContent value="lits">
          <LitsManagement
            lits={filterData(lits, ["numero", "typeLit"])}
            onEdit={handleEdit}
            onDelete={(id: number) => handleDelete(id, "lits")}
            loading={loading}
          />
        </TabsContent>

        <TabsContent value="factures">
          <FactureManagement
            factures={filterData(factures, ["numeroFacture", "patient.nom"])}
            onEdit={handleEdit}
            onDelete={(id: number) => handleDelete(id, "factures")}
            loading={loading}
          />
        </TabsContent>

        <TabsContent value="paiements">
          <PaiementsManagement
            paiements={filterData(paiements, ["referencePaiement", "modePaiement"])}
            onEdit={handleEdit}
            onDelete={(id: number) => handleDelete(id, "paiements")}
            loading={loading}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}

// Composants de gestion pour chaque type de données
function PatientsManagement({ patients, onEdit, onDelete, loading }: any) {
  if (loading) {
    return <div className="text-center py-8">Chargement des patients...</div>
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
      {patients.map((patient: any) => (
       <Card
        key={patient.id}
        className="overflow-hidden rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 bg-white"
        >
        {/* Header coloré */}
        <div className="bg-gradient-to-r from-blue-600 to-cyan-500 p-4 flex items-center text-white">
          <div className="w-12 h-12 flex items-center justify-center rounded-full bg-white/20 text-lg font-bold mr-3">
            {patient.prenom?.[0]}{patient.nom?.[0]}
          </div>
          <div>
            <h3 className="text-lg font-semibold">
              {patient.nomComplet}
            </h3>
            <p className="text-xs opacity-80">ID: #{patient.id}</p>
          </div>
          <div className="ml-auto">
            <Badge
              className={`${
                patient.statut === "actif" ? "bg-green-500" : "bg-gray-400"
              } text-white`}
            >
              {patient.statut}
            </Badge>
          </div>
        </div>

        {/* Body */}
        <CardContent className="p-4 text-sm">
          <div className="grid grid-cols-2 gap-4">
            {/* Infos personnelles */}
            <div className="space-y-2">
              <p><span className="text-gray-500">🎂 Date naissance :</span> {new Date(patient.dateNaissance).toLocaleDateString()}</p>
              <p><span className="text-gray-500">⚕️ Sexe :</span> {patient.sexe === "M" ? "Masculin" : "Féminin"}</p>
              <p><span className="text-gray-500">🆔 N° Sécu :</span> {patient.numeroSecuriteSociale}</p>
            </div>

            {/* Contact */}
            <div className="space-y-2">
              <p><span className="text-gray-500">📞 Téléphone :</span> {patient.telephone || "Non renseigné"}</p>
              <p><span className="text-gray-500">📧 Email :</span> {patient.email || "Non renseigné"}</p>
              <p><span className="text-gray-500">🏠 Adresse :</span> {patient.adresse || "Non renseignée"}</p>
            </div>
          </div>

          {/* Dossier médical */}
          <div className="mt-4">
            <p className="font-medium text-gray-700 mb-1">📋 Dossier médical :</p>
            <p className="text-gray-600 italic">{patient.dossierMedical || "Aucun dossier disponible"}</p>
          </div>

          {/* Date création */}
          <div className="mt-4 text-xs text-gray-400">
            Créé le : {new Date(patient.dateCreation).toLocaleDateString()}
          </div>
        </CardContent>

        {/* Footer */}
        <CardFooter className="p-3 bg-gray-50 flex justify-end gap-2">
          <Button size="sm" variant="outline" onClick={() => onEdit(patient)}>
            ✏️ Modifier
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="text-red-500 border-red-300"
            onClick={() => onDelete(patient.id)}
          >
            🗑️ Supprimer
          </Button>

        </CardFooter>
      </Card>



      ))}
    </div>
  )
}

function MedecinsManagement({ medecins, onEdit, onDelete, loading }: any) {
  if (loading) {
    return <div className="text-center py-8">Chargement des médecins...</div>
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
      {medecins.map((medecin: any) => (
        <Card
          key={medecin.id}
          className="overflow-hidden rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 bg-white"
        >
          {/* Header coloré */}
          <div className="bg-gradient-to-r from-green-600 to-emerald-500 p-4 flex items-center text-white">
            <div className="w-12 h-12 flex items-center justify-center rounded-full bg-white/20 text-lg font-bold mr-3">
              {medecin.prenom?.[0]}{medecin.nom?.[0]}
            </div>
            <div>
              <h3 className="text-lg font-semibold">{medecin.nomComplet}</h3>
              <p className="text-xs opacity-80">Spécialité : {medecin.specialite}</p>
            </div>
            <div className="ml-auto">
              <Badge
                className={`${
                  medecin.statut === "actif" ? "bg-green-500" : "bg-gray-400"
                } text-white`}
              >
                {medecin.statut}
              </Badge>
            </div>
          </div>

          {/* Body */}
          <CardContent className="p-4 text-sm">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <p><span className="text-gray-500">📞 Téléphone :</span> {medecin.telephone || "Non renseigné"}</p>
                <p><span className="text-gray-500">📧 Email :</span> {medecin.email || "Non renseigné"}</p>
              </div>
              <div className="space-y-2">
                <p><span className="text-gray-500">🆔 N° d’Ordre :</span> {medecin.numeroOrdre || "N/A"}</p>
              </div>
            </div>
          </CardContent>

          {/* Footer */}
          <CardFooter className="p-3 bg-gray-50 flex justify-end gap-2">
            <Button size="sm" variant="outline" onClick={() => onEdit(medecin)}>
              ✏️ Modifier
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="text-red-500 border-red-300"
              onClick={() => onDelete(medecin.id)}
            >
              🗑️ Supprimer
            </Button>
            
          </CardFooter>
        </Card>

      ))}
    </div>
  )
}

function ServicesManagement({ services, onEdit, onDelete, loading }: any) {
  if (loading) {
    return <div className="text-center py-8">Chargement des services...</div>
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {services.map((service: any) => (
        <Card
          key={service.id}
          className="overflow-hidden rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 bg-white"
        >
          {/* Header coloré */}
          <div className="bg-gradient-to-r from-purple-600 to-indigo-500 p-4 flex items-center text-white">
            <div className="w-12 h-12 flex items-center justify-center rounded-full bg-white/20 text-lg font-bold mr-3">
              {service.nom?.[0]}
            </div>
            <div>
              <h3 className="text-lg font-semibold">{service.nom}</h3>
              <p className="text-xs opacity-80">Étage {service.etage}</p>
            </div>
          </div>

          {/* Body */}
          <CardContent className="p-4 text-sm">
            <div className="space-y-2">
              <p className="text-gray-600">📝 {service.description}</p>
              <p><span className="text-gray-500">📞 Téléphone :</span> {service.telephone || "Non renseigné"}</p>
              <p>
                <span className="text-gray-500">👨‍⚕️ Chef de service :</span>{" "}
                {service.chefServiceId ? `Médecin #${service.chefServiceId}` : "Non défini"}
              </p>
            </div>
          </CardContent>

          {/* Footer */}
          <CardFooter className="p-4 bg-gray-50 flex justify-end gap-2">
            <Button size="sm" variant="outline" onClick={() => onEdit(service)}>
              ✏️ Modifier
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="text-red-500 border-red-300"
              onClick={() => onDelete(service.id)}
            >
              🗑️ Supprimer
            </Button>
          </CardFooter>
        </Card>

      ))}
    </div>
  )
}

function RendezVousManagement({ rendezVous, onEdit, onDelete, loading }: any) {
  if (loading) {
    return <div className="text-center py-8">Chargement des rendez-vous...</div>
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {rendezVous.map((rdv: any) => (
        <Card
          key={rdv.id}
          className="overflow-hidden rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 bg-white"
        >
          {/* Header coloré */}
          <div className="bg-gradient-to-r from-cyan-600 to-blue-500 p-4 flex items-center text-white">
            <div className="w-12 h-12 flex items-center justify-center rounded-full bg-white/20 text-lg font-bold mr-3">
              📅
            </div>
            <div>
              <h3 className="text-lg font-semibold">{rdv.objet}</h3>
              <p className="text-xs opacity-80">
                {new Date(rdv.dateRdv).toLocaleString()}
              </p>
            </div>
            <div className="ml-auto">
              <Badge
                className={`${
                  rdv.statut === "confirmé"
                    ? "bg-green-500"
                    : rdv.statut === "annulé"
                    ? "bg-red-500"
                    : "bg-yellow-500"
                } text-white`}
              >
                {rdv.statut}
              </Badge>
            </div>
          </div>

          {/* Body */}
          <CardContent className="p-4 text-sm space-y-2">
            <p>
              <span className="text-gray-500">👤 Patient :</span>{" "}
              {rdv.patient?.nomComplet}
            </p>
            <p>
              <span className="text-gray-500">👨‍⚕️ Médecin :</span>{" "}
              {rdv.medecin?.nomComplet} ({rdv.medecin?.specialite})
            </p>
            {rdv.urgence && (
              <p className="text-red-600 font-semibold">🚨 Urgence</p>
            )}
            {rdv.observations && (
              <p>
                <span className="text-gray-500">📝 Obs. :</span>{" "}
                {rdv.observations}
              </p>
            )}
          </CardContent>

          {/* Footer */}
          <CardFooter className="p-4 bg-gray-50 flex justify-end gap-2">
            <Button size="sm" variant="outline" onClick={() => onEdit(rdv)}>
              ✏️ Modifier
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="text-red-500 border-red-300"
              onClick={() => onDelete(rdv.id)}
            >
              🗑️ Supprimer
            </Button>
          </CardFooter>
        </Card>

      ))}
    </div>
  )
}

function HospitalisationsManagement({ hospitalisations, onEdit, onDelete, loading }: any) {
  if (loading) {
    return <div className="text-center py-8">Chargement des hospitalisations...</div>
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {hospitalisations.map((hosp: any) => (
        <Card
            key={hosp.id}
            className="overflow-hidden rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 bg-white"
          >
            {/* Header coloré */}
            <div className="bg-gradient-to-r from-red-600 to-orange-500 p-4 flex items-center text-white">
              <div className="w-12 h-12 flex items-center justify-center rounded-full bg-white/20 text-lg font-bold mr-3">
                🏥
              </div>
              <div>
                <h3 className="text-lg font-semibold">
                  {hosp.patient?.nomComplet}
                </h3>
                <p className="text-xs opacity-80">Lit {hosp.lit?.numero} ({hosp.lit?.typeLit})</p>
              </div>
              <div className="ml-auto">
                <Badge
                  className={`${
                    hosp.statut === "en_cours"
                      ? "bg-yellow-500"
                      : hosp.statut === "terminé"
                      ? "bg-green-500"
                      : "bg-gray-400"
                  } text-white`}
                >
                  {hosp.statut}
                </Badge>
              </div>
            </div>

            {/* Body */}
            <CardContent className="p-4 text-sm space-y-2">
              <p><span className="text-gray-500">👨‍⚕️ Médecin :</span> {hosp.medecin?.nomComplet} ({hosp.medecin?.specialite})</p>
              <p><span className="text-gray-500">📅 Admission :</span> {new Date(hosp.dateAdmission).toLocaleString()}</p>
              <p><span className="text-gray-500">📅 Sortie prévue :</span> {hosp.dateSortiePrevue ? new Date(hosp.dateSortiePrevue).toLocaleDateString() : "N/A"}</p>
              {hosp.dateSortieReelle && (
                <p><span className="text-gray-500">📅 Sortie réelle :</span> {new Date(hosp.dateSortieReelle).toLocaleDateString()}</p>
              )}
              <p><span className="text-gray-500">📝 Motif :</span> {hosp.motifAdmission}</p>
              <p><span className="text-gray-500">⚕️ Diagnostic :</span> {hosp.diagnostic}</p>
              {hosp.urgence && <p className="text-red-600 font-semibold">🚨 Urgence</p>}
            </CardContent>

            {/* Footer */}
            <CardFooter className="p-4 bg-gray-50 flex justify-end gap-2">
              <Button size="sm" variant="outline" onClick={() => onEdit(hosp)}>
                ✏️ Modifier
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="text-red-500 border-red-300"
                onClick={() => onDelete(hosp.id)}
              >
                🗑️ Supprimer
              </Button>
            </CardFooter>
          </Card>

      ))}
    </div>
  )
}

function MedicamentsManagement({ medicaments, onEdit, onDelete, loading }: any) {
  if (loading) {
    return <div className="text-center py-8">Chargement de la pharmacie...</div>
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
      {medicaments.map((med: any) => (
        <Card
          key={med.id}
          className="overflow-hidden rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 bg-white"
        >
          {/* Header coloré */}
          <div className="bg-gradient-to-r from-pink-600 to-rose-500 p-4 flex items-center text-white">
            <div className="w-12 h-12 flex items-center justify-center rounded-full bg-white/20 text-lg font-bold mr-3">
              💊
            </div>
            <div>
              <h3 className="text-lg font-semibold">{med.nom}</h3>
              <p className="text-xs opacity-80">Stock : {med.stock} unités</p>
            </div>
            <div className="ml-auto">
              <Badge
                className={`${
                  med.statutStock === "rupture"
                    ? "bg-red-500"
                    : med.statutStock === "faible"
                    ? "bg-yellow-500"
                    : "bg-green-500"
                } text-white`}
              >
                {med.statutStock === "rupture"
                  ? "Rupture"
                  : med.statutStock === "faible"
                  ? "Stock faible"
                  : "Stock normal"}
              </Badge>
            </div>
          </div>

          {/* Body */}
          <CardContent className="p-4 text-sm space-y-2">
            <p>
              <span className="text-gray-500">💰 Prix unitaire :</span>{" "}
              {med.prixUnitaire} DH
            </p>
            <p>
              <span className="text-gray-500">🏭 Fournisseur :</span>{" "}
              {med.fournisseur || "Non renseigné"}
            </p>
            <p>
              <span className="text-gray-500">📅 Expiration :</span>{" "}
              {med.dateExpiration
                ? new Date(med.dateExpiration).toLocaleDateString()
                : "Non spécifiée"}
            </p>
          </CardContent>

          {/* Footer */}
          <CardFooter className="p-4 bg-gray-50 flex justify-end gap-2">
            <Button size="sm" variant="outline" onClick={() => onEdit(med)}>
              ✏️ Modifier
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="text-red-500 border-red-300"
              onClick={() => onDelete(med.id)}
            >
              🗑️ Supprimer
            </Button>
          </CardFooter>
        </Card>

      ))}
    </div>
  )
}

function ChambresManagement({ chambres, onEdit, onDelete, loading }: any) {
  if (loading) {
    return <div className="text-center py-8">Chargement des chambres...</div>
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
      {chambres.map((chambre: any) => (
        <Card
          key={chambre.id}
          className="overflow-hidden rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 bg-white"
        >
          {/* Header coloré */}
          <div className="bg-gradient-to-r from-indigo-600 to-purple-500 p-4 flex items-center text-white">
            <div className="w-12 h-12 flex items-center justify-center rounded-full bg-white/20 text-lg font-bold mr-3">
              🛏️
            </div>
            <div>
              <h3 className="text-lg font-semibold">
                Chambre {chambre.numeroChambre || chambre.id}
              </h3>
              <p className="text-xs opacity-80">
                {chambre.service?.nom} (Étage {chambre.service?.etage})
              </p>
            </div>
            <div className="ml-auto">
              <Badge
                className={`${
                  chambre.statut === "disponible"
                    ? "bg-green-500"
                    : chambre.statut === "occupée"
                    ? "bg-red-500"
                    : "bg-gray-400"
                } text-white`}
              >
                {chambre.statut}
              </Badge>
            </div>
          </div>

          {/* Body */}
          <CardContent className="p-4 text-sm space-y-2">
            <p><span className="text-gray-500">💰 Prix :</span> {chambre.prixParJour} DH / jour</p>
            {chambre.equipements && (
              <p><span className="text-gray-500">🛠️ Équipements :</span> {chambre.equipements}</p>
            )}
            <div>
              <span className="text-gray-500">🛏️ Lits :</span>
              <ul className="list-disc list-inside text-gray-700">
                {chambre.lits?.map((lit: any) => (
                  <li key={lit.id}>
                    {lit.numero} ({lit.typeLit}) - {lit.statut}
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>

          {/* Footer */}
          <CardFooter className="p-3 bg-gray-50 flex justify-end gap-2">
            <Button size="sm" variant="outline" onClick={() => onEdit(chambre)}>
              ✏️ Modifier
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="text-red-500 border-red-300"
              onClick={() => onDelete(chambre.id)}
            >
              🗑️ Supprimer
            </Button>
          </CardFooter>
        </Card>

      ))}
    </div>
  )
}

function LitsManagement({ lits, onEdit, onDelete, loading }: any) {
  if (loading) {
    return <div className="text-center py-8">Chargement des lits...</div>
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
      {lits.map((lit: any) => (
        <Card
          key={lit.id}
          className="overflow-hidden rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 bg-white"
        >
          {/* Header coloré */}
          <div className="bg-gradient-to-r from-sky-600 to-blue-500 p-4 flex items-center text-white">
            <div className="w-12 h-12 flex items-center justify-center rounded-full bg-white/20 text-lg font-bold mr-3">
              🛏️
            </div>
            <div>
              <h3 className="text-lg font-semibold">Lit {lit.numero}</h3>
              <p className="text-xs opacity-80">{lit.typeLit || "Non spécifié"}</p>
            </div>
            <div className="ml-auto">
              <Badge
                className={`${
                  lit.statut === "disponible"
                    ? "bg-green-500"
                    : lit.statut === "occupé"
                    ? "bg-red-500"
                    : "bg-gray-400"
                } text-white`}
              >
                {lit.statut}
              </Badge>
            </div>
          </div>

          {/* Body */}
          <CardContent className="p-4 text-sm space-y-2">
            <p>
              <span className="text-gray-500">🏠 Chambre :</span>{" "}
              {lit.chambre?.numeroChambre || lit.chambre?.id}
            </p>
            <p>
              <span className="text-gray-500">💰 Prix / jour :</span>{" "}
              {lit.chambre?.prixParJour} DH
            </p>
            {lit.chambre?.equipements && (
              <p>
                <span className="text-gray-500">🛠️ Équipements :</span>{" "}
                {lit.chambre.equipements}
              </p>
            )}
          </CardContent>

          {/* Footer */}
          <CardFooter className="p-4 bg-gray-50 flex justify-end gap-2">
            <Button size="sm" variant="outline" onClick={() => onEdit(lit)}>
              ✏️ Modifier
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="text-red-500 border-red-300"
              onClick={() => onDelete(lit.id)}
            >
              🗑️ Supprimer
            </Button>
          </CardFooter>
        </Card>

      ))}
    </div>
  )
}



function PaiementsManagement({ paiements, onEdit, onDelete, loading }: any) {
  if (loading) {
    return <div className="text-center py-8">Chargement des paiements...</div>
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {paiements.map((paiement: any) => (
        <Card
          key={paiement.id}
          className="overflow-hidden rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 bg-white"
        >
          {/* Header coloré */}
          <div className="bg-gradient-to-r from-teal-600 to-emerald-500 p-4 flex items-center text-white">
            <div className="w-12 h-12 flex items-center justify-center rounded-full bg-white/20 text-lg font-bold mr-3">
              💳
            </div>
            <div>
              <h3 className="text-lg font-semibold">{paiement.referencePaiement}</h3>
              <p className="text-xs opacity-80">
                Facture : {paiement.facture?.numeroFacture}
              </p>
            </div>
            <div className="ml-auto">
              <Badge
                className={`${
                  paiement.statut === "validé"
                    ? "bg-green-500"
                    : paiement.statut === "rejeté"
                    ? "bg-red-500"
                    : "bg-yellow-500"
                } text-white`}
              >
                {paiement.statut}
              </Badge>
            </div>
          </div>

          {/* Body */}
          <CardContent className="p-4 text-sm space-y-2">
            <p><span className="text-gray-500">💰 Montant :</span> {paiement.montant} DH</p>
            <p><span className="text-gray-500">📅 Date :</span> {new Date(paiement.datePaiement).toLocaleDateString()}</p>
            <p><span className="text-gray-500">🏦 Mode :</span> {paiement.modePaiement}</p>
            {paiement.observations && (
              <p><span className="text-gray-500">📝 Obs. :</span> {paiement.observations}</p>
            )}
          </CardContent>

          {/* Footer */}
          <CardFooter className="p-4 bg-gray-50 flex justify-end gap-2">
            <Button size="sm" variant="outline" onClick={() => onEdit(paiement)}>
              ✏️ Modifier
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="text-red-500 border-red-300"
              onClick={() => onDelete(paiement.id)}
            >
              🗑️ Supprimer
            </Button>
            <Button
              size="sm"
              className="bg-teal-600 text-white"
              onClick={() => printReceipt(paiement)}
            >
              📋 Reçu
            </Button>
          </CardFooter>
        </Card>

      ))}
    </div>
  )
}

async function printReceipt(paiement: any) {
  const logoUrl = `${window.location.origin}/hopital-logo.jpg`

  // Charger la facture complète (avec patient)
  const factureRes = await fetch(`http://localhost:8080/api/factures/${paiement.facture.id}`)
  const facture = factureRes.ok ? await factureRes.json() : paiement.facture

  // Charger les lignes de facture
  const lignesRes = await fetch(`http://localhost:8080/api/factures/${paiement.facture.id}/lignes`)
  const lignes = lignesRes.ok ? await lignesRes.json() : []

  const patient = facture.patient || {}

  const content = `
    <html>
      <head>
        <style>
          body { font-family: 'Segoe UI', sans-serif; padding: 20px; color: #333; }
          .header { text-align: center; margin-bottom: 20px; }
          .logo { max-height: 80px; margin-bottom: 10px; }
          .hospital-name { font-size: 20px; font-weight: bold; color: #2c3e50; }
          .receipt { border: 1px solid #aaa; padding: 20px; border-radius: 6px; background: #fafafa; }
          .receipt h2 { text-align: center; margin-bottom: 20px; border-bottom: 1px solid #ddd; padding-bottom: 8px; }
          .row { margin: 6px 0; }
          .label { font-size: 16px; font-weight: 400; display: inline-block; width: 150px; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 14px; }
          th, td { border: 1px solid #ccc; padding: 6px 8px; }
          th { background: #f0f0f0; }
          .totals { margin-top: 20px; border-top: 2px solid #333; padding-top: 10px; }
          .totals .row { display: flex; justify-content: flex-end; margin: 4px 0; }
          .totals .label { width: 140px; text-align: right; margin-right: 10px; }
          .signature-section { margin-top: 60px; display: flex; justify-content: space-between; padding: 0 40px; }
          .signature-box { text-align: center; width: 45%; }
          .signature-line { margin-top: 60px; border-top: 1px solid #333; width: 100%; }
        </style>
      </head>
      <body>
        <div class="header">
          <img src="${logoUrl}" class="logo" />
          <div class="hospital-name">🏥 Hôpital Sidi Saïd – Meknès</div>
        </div>
        
        <div class="receipt">
          <h2>Reçu de Paiement</h2>
          <div class="row"><span class="label">Référence paiement :</span> ${paiement.referencePaiement}</div>
          <div class="row"><span class="label">Facture :</span> ${facture.numeroFacture}</div>
          <div class="row"><span class="label">Patient :</span> ${patient.nomComplet || (patient.prenom + " " + patient.nom)}</div>
          <div class="row"><span class="label">Date paiement :</span> ${new Date(paiement.datePaiement).toLocaleDateString()}</div>
          <div class="row"><span class="label">Mode :</span> ${paiement.modePaiement}</div>
        </div>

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
            ${lignes.map((l: any) => `
              <tr>
                <td>${l.description}</td>
                <td>${l.quantite}</td>
                <td>${l.prixUnitaire.toFixed(2)}</td>
                <td>${l.montantTotal.toFixed(2)}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>

        <div class="totals">
          <div class="row"><span class="label">Montant HT :</span> ${facture.montantHT.toFixed(2)} DH</div>
          <div class="row"><span class="label">TVA (${facture.tauxTVA}%):</span> ${facture.montantTVA.toFixed(2)} DH</div>
          <div class="row"><span class="label">Montant TTC :</span> <strong>${facture.montantTTC.toFixed(2)} DH</strong></div>
          <div class="row"><span class="label">Payé :</span> ${facture.montantPaye.toFixed(2)} DH</div>
          <div class="row"><span class="label">Restant :</span> ${facture.montantRestant.toFixed(2)} DH</div>
        </div>

        <div class="signature-section">
          <div class="signature-box">
            <p>👤 Patient</p>
            <div class="signature-line"></div>
          </div>
          <div class="signature-box">
            <p>👨‍⚕️ Personnel hospitalier<br/>Signature & Cachet</p>
            <div class="signature-line"></div>
          </div>
        </div>
      </body>
    </html>
  `

  const printWindow = window.open("", "_blank")
  if (printWindow) {
    printWindow.document.write(content)
    printWindow.document.close()
    
    // attendre que les ressources (logo) soient chargées
    printWindow.onload = () => {
      setTimeout(() => {
        printWindow.print()
      }, 500) // 0.5s de délai
    }
  }

}


