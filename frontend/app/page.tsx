"use client"

import type React from "react"
import { useState, useEffect, useRef } from "react"
import {
  Mic,
  MicOff,
  UserIcon,
  Calendar,
  Package,
  Bed,
  History,
  LogOut,
  Send,
  MessageSquare,
  Volume2,
  VolumeX,
  HelpCircle,
  Sparkles,
  Brain,
  Zap,
  Building2,
  CreditCard,
  DollarSign,
  Stethoscope,
  Settings,
  UserPlus,
  ArrowLeft,
  Eye,
  EyeOff,
  Check,
  X,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { ManagementTabs } from "@/components/management/management-tabs"

// Types pour les données de l'API
interface Command {
  id: number
  texteCommande: string
  reponse: string
  timestamp: string
  type: string
}

interface Patient {
  id: number
  nom: string
  prenom: string
  dateNaissance: string
  sexe: string
  telephone: string
  dossierMedical: string
  nomComplet: string
}

interface Medecin {
  id: number
  nom: string
  prenom: string
  specialite: string
  nomComplet: string
}

interface RendezVous {
  id: number
  patient: Patient
  medecin: Medecin
  dateRdv: string
  objet: string
  statut: string
}

interface Hospitalisation {
  id: number
  patient: Patient
  medecin: Medecin
  lit: { numero: string }
  dateAdmission: string
  motifAdmission: string
  diagnostic: string
  statut: string
}

interface Facture {
  id: number
  numeroFacture: string
  patient: Patient
  montantTTC: number
  dateFacture: string
  statut: string
  typeFacture: string
  montantPaye: number      
  montantRestant: number   
}

interface Medicament {
  id: number
  nom: string
  stock: number
  statutStock: string
}

interface BlocStats {
  service: string
  disponibles: number
  total: number
}

// Configuration API
const API_BASE_URL = "http://localhost:8080/api"

export default function ModernHospitalVoiceAssistant() {
  const [isListening, setIsListening] = useState(false)
  const [currentCommand, setCurrentCommand] = useState("")
  const [textCommand, setTextCommand] = useState("")
  const [commands, setCommands] = useState<Command[]>([])
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [currentUser, setCurrentUser] = useState<{ id: number; nom: string; role: string } | null>(null)
  const [activeTab, setActiveTab] = useState("assistant")
  const [loading, setLoading] = useState(false)
  const [inputMode, setInputMode] = useState<"voice" | "text">("voice")
  const [speechEnabled, setSpeechEnabled] = useState(true)
  const [showHelp, setShowHelp] = useState(false)
  const { toast } = useToast()
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // États pour les données
  const [patients, setPatients] = useState<Patient[]>([])
  const [rendezVous, setRendezVous] = useState<RendezVous[]>([])
  const [hospitalisations, setHospitalisations] = useState<Hospitalisation[]>([])
  const [factures, setFactures] = useState<Facture[]>([])
  const [medicaments, setMedicaments] = useState<Medicament[]>([])
  const [blocsStats, setBlocsStats] = useState<BlocStats[]>([])

  // Charger les données depuis l'API
  const loadData = async () => {
    if (!currentUser) return

    try {
      setLoading(true)

      const [patientsRes, rendezVousRes, hospitalisationsRes, facturesRes, medicamentsRes, blocsRes, historiqueRes] =
        await Promise.all([
          fetch(`${API_BASE_URL}/data/patients`),
          fetch(`${API_BASE_URL}/data/rendez-vous`),
          fetch(`${API_BASE_URL}/data/hospitalisations`),
          fetch(`${API_BASE_URL}/data/factures`),
          fetch(`${API_BASE_URL}/data/medicaments`),
          fetch(`${API_BASE_URL}/data/blocs`),
          fetch(`${API_BASE_URL}/data/historique/${currentUser.id}`),
        ])

      if (patientsRes.ok) setPatients(await patientsRes.json())
      if (rendezVousRes.ok) setRendezVous(await rendezVousRes.json())
      if (hospitalisationsRes.ok) setHospitalisations(await hospitalisationsRes.json())
      if (facturesRes.ok) setFactures(await facturesRes.json())
      if (medicamentsRes.ok) setMedicaments(await medicamentsRes.json())
      if (blocsRes.ok) setBlocsStats(await blocsRes.json())
      if (historiqueRes.ok) setCommands(await historiqueRes.json())
    } catch (error) {
      toast({
        title: "Erreur de connexion",
        description: "Impossible de charger les données du serveur",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (isLoggedIn && currentUser) {
      loadData()
    }
  }, [isLoggedIn, currentUser])

  const processCommand = async (command: string, isVoice = false) => {
    if (!currentUser || !command.trim()) return

    try {
      setLoading(true)
      const endpoint = isVoice ? "command" : "text-command"
      const response = await fetch(`${API_BASE_URL}/voice/${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          commande: command,
          utilisateurId: currentUser.id,
        }),
      })

      if (response.ok) {
        const result = await response.json()

        // Ajouter la commande à l'historique local
        const newCommand: Command = {
          id: Date.now(),
          texteCommande: command,
          reponse: result.reponse,
          timestamp: new Date().toISOString(),
          type: result.type,
        }

        setCommands((prev) => [newCommand, ...prev])

        // Synthèse vocale si activée
        if (speechEnabled && "speechSynthesis" in window) {
          const utterance = new SpeechSynthesisUtterance(
            result.reponse.replace(/\*\*/g, "").replace(/[🔴🟡🟢🔵✅❌⚠️🚨📅👤💊🛏️👨‍⚕️🏥🤖📋💡🎤💰💳🏥]/gu, ""),
          )
          utterance.lang = "fr-FR"
          utterance.rate = 0.9
          speechSynthesis.speak(utterance)
        }

        // Recharger les données si nécessaire
        if (result.success) {
          await loadData()
        }

        toast({
          title: result.success ? "✅ Commande traitée" : "❌ Commande non reconnue",
          description:
            result.reponse.substring(0, 100).replace(/\*\*/g, "") + (result.reponse.length > 100 ? "..." : ""),
          variant: result.success ? "default" : "destructive",
        })
      } else {
        throw new Error("Erreur lors du traitement de la commande")
      }
    } catch (error) {
      toast({
        title: "Erreur de communication",
        description: "Impossible de traiter la commande. Vérifiez votre connexion.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleVoiceCommand = (command: string) => {
    setCurrentCommand(command)
    processCommand(command, true)
  }

  const handleTextCommand = () => {
    if (textCommand.trim()) {
      processCommand(textCommand.trim(), false)
      setTextCommand("")
    }
  }

  const startListening = () => {
    setIsListening(true)

    if ("webkitSpeechRecognition" in window || "SpeechRecognition" in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition
      const recognition = new SpeechRecognition()

      recognition.lang = "fr-FR"
      recognition.continuous = false
      recognition.interimResults = false
      recognition.maxAlternatives = 1

      recognition.onresult = (event: any) => {
        const command = event.results[0][0].transcript
        handleVoiceCommand(command)
        setIsListening(false)
      }

      recognition.onerror = (event: any) => {
        setIsListening(false)
        let errorMessage = "Erreur de reconnaissance vocale"
        switch (event.error) {
          case "no-speech":
            errorMessage = "Aucune parole détectée. Parlez plus fort."
            break
          case "audio-capture":
            errorMessage = "Microphone non accessible. Vérifiez les permissions."
            break
          case "not-allowed":
            errorMessage = "Permission microphone refusée."
            break
          case "network":
            errorMessage = "Erreur réseau. Vérifiez votre connexion."
            break
        }

        toast({
          title: "🎤 Erreur vocale",
          description: errorMessage,
          variant: "destructive",
        })
      }

      recognition.onend = () => {
        setIsListening(false)
      }

      recognition.start()
    } else {
      // Simulation pour navigateurs non compatibles
      setTimeout(() => {
        const simulatedCommands = [
          "Bonjour, comment allez-vous ?",
          "Quels sont les rendez-vous du Dr. Karim ?",
          "Montre-moi le dossier du patient un",
          "Qui est hospitalisé ?",
          "Factures impayées",
          "Quel est le stock de paracétamol ?",
        ]
        const randomCommand = simulatedCommands[Math.floor(Math.random() * simulatedCommands.length)]
        handleVoiceCommand(randomCommand)
        setIsListening(false)
      }, 2000)
    }
  }

  const stopListening = () => {
    setIsListening(false)
    if ("speechSynthesis" in window) {
      speechSynthesis.cancel()
    }
  }

  const handleLogin = async (credentials: { nom: string; motDePasse: string }) => {
    try {
      setLoading(true)
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(credentials),
      })

      if (response.ok) {
        const result = await response.json()
        if (result.success) {
          setCurrentUser({
            id: result.userId,
            nom: result.nom,
            role: result.role,
          })
          setIsLoggedIn(true)
          toast({
            title: "🎉 Connexion réussie",
            description: `Bienvenue ${result.nom} !`,
          })
        } else {
          toast({
            title: "❌ Erreur de connexion",
            description: result.message,
            variant: "destructive",
          })
        }
      } else {
        throw new Error("Erreur de connexion")
      }
    } catch (error) {
      toast({
        title: "🌐 Erreur réseau",
        description: "Impossible de se connecter au serveur",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (registerData: {
    nom: string
    motDePasse: string
    confirmMotDePasse: string
    role: string
    email?: string
    telephone?: string
  }) => {
    try {
      setLoading(true)
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(registerData),
      })

      if (response.ok) {
        const result = await response.json()
        if (result.success) {
          toast({
            title: "🎉 Inscription réussie",
            description: result.message,
          })
          return true
        } else {
          toast({
            title: "❌ Erreur d'inscription",
            description: result.message,
            variant: "destructive",
          })
          return false
        }
      } else {
        throw new Error("Erreur d'inscription")
      }
    } catch (error) {
      toast({
        title: "🌐 Erreur réseau",
        description: "Impossible de créer le compte",
        variant: "destructive",
      })
      return false
    } finally {
      setLoading(false)
    }
  }

  const checkNomDisponible = async (nom: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/check-nom/${encodeURIComponent(nom)}`)
      if (response.ok) {
        return await response.json()
      }
      return false
    } catch (error) {
      return false
    }
  }

  const handleLogout = () => {
    setIsLoggedIn(false)
    setCurrentUser(null)
    setCommands([])
    setPatients([])
    setRendezVous([])
    setHospitalisations([])
    setFactures([])
    setMedicaments([])
    setBlocsStats([])
    if ("speechSynthesis" in window) {
      speechSynthesis.cancel()
    }
  }

  const quickCommands = [
    { text: "👋 Bonjour", icon: "👋" },
    { text: "📅 Rendez-vous du Dr. Karim", icon: "📅" },
    { text: "👤 Dossier patient un", icon: "👤" },
    { text: "🏥 Qui est hospitalisé", icon: "🏥" },
    { text: "💰 Factures impayées", icon: "💰" },
    { text: "💊 Stock paracétamol", icon: "💊" },
    { text: "🛏️ Lits cardiologie", icon: "🛏️" },
    { text: "❓ Aide", icon: "❓" },
  ]

  if (!isLoggedIn) {
    return (
      <ModernAuthScreen
        onLogin={handleLogin}
        onRegister={handleRegister}
        checkNomDisponible={checkNomDisponible}
        loading={loading}
      />
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Header moderne avec glassmorphism */}
      <header className="backdrop-blur-md bg-white/80 shadow-lg border-b border-white/20 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                  <Brain className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    Assistant  Hospitalier
                  </h1>
                  <p className="text-xs text-gray-500">Gestion Hospitalière Complète</p>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              {/* Contrôles audio avec design moderne */}
              <div className="flex items-center space-x-2 bg-white/50 rounded-full px-3 py-1 backdrop-blur-sm">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSpeechEnabled(!speechEnabled)}
                  className={`rounded-full ${speechEnabled ? "text-green-600" : "text-gray-400"}`}
                  title={speechEnabled ? "Désactiver la synthèse vocale" : "Activer la synthèse vocale"}
                >
                  {speechEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowHelp(!showHelp)}
                  className="rounded-full text-blue-600"
                  title="Aide"
                >
                  <HelpCircle className="w-4 h-4" />
                </Button>
              </div>

              <div className="flex items-center space-x-3 bg-white/50 rounded-full px-4 py-2 backdrop-blur-sm">
                <Avatar className="ring-2 ring-blue-200">
                  <AvatarImage src="/placeholder.svg?height=32&width=32" />
                  <AvatarFallback className="bg-gradient-to-r from-blue-500 to-purple-500 text-white">
                    {currentUser?.nom
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </AvatarFallback>
                </Avatar>
                <div className="hidden sm:block">
                  <p className="text-sm font-medium text-gray-900">{currentUser?.nom}</p>
                  <p className="text-xs text-gray-500 capitalize">{currentUser?.role}</p>
                </div>
                <Button variant="ghost" size="sm" onClick={handleLogout} className="rounded-full text-red-500">
                  <LogOut className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 bg-white/50 backdrop-blur-sm rounded-xl p-1">
            <TabsTrigger
              value="assistant"
              className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-md"
            >
              <Brain className="w-4 h-4 mr-2" />
              Assistant 
            </TabsTrigger>
            <TabsTrigger
              value="gestion"
              className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-md"
            >
              <Settings className="w-4 h-4 mr-2" />
              Gestion
            </TabsTrigger>
            <TabsTrigger
              value="facturation"
              className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-md"
            >
              <CreditCard className="w-4 h-4 mr-2" />
              Facturation
            </TabsTrigger>
            <TabsTrigger
              value="paiements"
              className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-md"
            >
              <DollarSign className="w-4 h-4 mr-2" />
              Paiements
            </TabsTrigger>            
          </TabsList>
          <TabsContent value="gestion">
            <ManagementTabs currentUser={currentUser} />
          </TabsContent>
          <TabsContent value="assistant" className="space-y-6">
            {/* Aide contextuelle moderne */}
            {showHelp && (
              <Alert className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200 shadow-lg">
                <Sparkles className="h-4 w-4 text-blue-600" />
                <AlertDescription className="text-blue-800">
                  <strong>💡 Commandes disponibles :</strong>
                  <br />• "Bonjour" - Salutation
                  <br />• "Dossier patient un" - Informations patient
                  <br />• "Qui est hospitalisé ?" - Patients hospitalisés
                  <br />• "Factures impayées" - Facturation en retard
                  <br />• "Stock paracétamol" - Inventaire médicaments
                  <br />• "Lits cardiologie" - Disponibilité des lits
                  <br />• "Aide" - Liste complète des commandes
                </AlertDescription>
              </Alert>
            )}

            {/* Interface principale moderne */}
            <Card className="w-full max-w-4xl mx-auto bg-white/80 backdrop-blur-sm shadow-xl border-0">
              <CardHeader className="text-center bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-t-lg">
                <CardTitle className="flex items-center justify-center space-x-3 text-2xl">
                  {inputMode === "voice" ? <Mic className="w-8 h-8" /> : <MessageSquare className="w-8 h-8" />}
                  <span>Assistant de Gestion Hospitalière</span>
                  <Sparkles className="w-6 h-6" />
                </CardTitle>
                <CardDescription className="text-blue-100">
                  Gestion hospitalière complète - Mode {inputMode === "voice" ? "vocal" : "textuel"}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6 p-8">
                {/* Sélecteur de mode moderne */}
                <div className="flex items-center justify-center space-x-6 bg-gray-50 rounded-xl p-4">
                  <div className="flex items-center space-x-2">
                    <Mic className={`w-5 h-5 ${inputMode === "voice" ? "text-blue-600" : "text-gray-400"}`} />
                    <span
                      className={`text-sm font-medium ${inputMode === "voice" ? "text-blue-600" : "text-gray-500"}`}
                    >
                      Vocal
                    </span>
                  </div>
                  <Switch
                    checked={inputMode === "text"}
                    onCheckedChange={(checked) => setInputMode(checked ? "text" : "voice")}
                    className="data-[state=checked]:bg-purple-600"
                  />
                  <div className="flex items-center space-x-2">
                    <MessageSquare
                      className={`w-5 h-5 ${inputMode === "text" ? "text-purple-600" : "text-gray-400"}`}
                    />
                    <span
                      className={`text-sm font-medium ${inputMode === "text" ? "text-purple-600" : "text-gray-500"}`}
                    >
                      Texte
                    </span>
                  </div>
                </div>

                {/* Interface vocale moderne */}
                {inputMode === "voice" && (
                  <div className="flex flex-col items-center space-y-6">
                    <div className="relative">
                      <Button
                        size="lg"
                        className={`w-32 h-32 rounded-full shadow-2xl transition-all duration-300 ${
                          isListening
                            ? "bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 animate-pulse scale-110"
                            : "bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 hover:scale-105"
                        }`}
                        onClick={isListening ? stopListening : startListening}
                        disabled={loading}
                      >
                        {isListening ? <MicOff className="w-12 h-12" /> : <Mic className="w-12 h-12" />}
                      </Button>
                      {isListening && (
                        <div className="absolute -inset-4 rounded-full border-4 border-red-300 animate-ping"></div>
                      )}
                    </div>

                    <div className="text-center">
                      {isListening ? (
                        <Alert className="bg-gradient-to-r from-red-50 to-pink-50 border-red-200">
                          <Zap className="h-4 w-4 text-red-600" />
                          <AlertDescription className="text-red-800 font-medium">
                            🎤 Écoute active... Parlez maintenant !
                          </AlertDescription>
                        </Alert>
                      ) : loading ? (
                        <Alert className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
                          <Brain className="h-4 w-4 text-blue-600 animate-spin" />
                          <AlertDescription className="text-blue-800 font-medium">
                            🧠 Traitement intelligent en cours...
                          </AlertDescription>
                        </Alert>
                      ) : (
                        <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl p-4">
                          <p className="text-gray-700 font-medium">Cliquez sur le microphone pour parler</p>
                          <p className="text-sm text-gray-500 mt-1">Gestion hospitalière complète !</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Interface textuelle moderne */}
                {inputMode === "text" && (
                  <div className="space-y-4">
                    <div className="flex space-x-3">
                      <Textarea
                        ref={textareaRef}
                        placeholder="💬 Tapez votre question ici... (ex: Dossier patient un, Qui est hospitalisé, Factures impayées, etc.)"
                        value={textCommand}
                        onChange={(e) => setTextCommand(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault()
                            handleTextCommand()
                          }
                        }}
                        className="flex-1 min-h-[120px] resize-none bg-white/50 backdrop-blur-sm border-gray-200 focus:border-blue-400 focus:ring-blue-400 rounded-xl"
                        disabled={loading}
                      />
                      <Button
                        onClick={handleTextCommand}
                        disabled={loading || !textCommand.trim()}
                        size="lg"
                        className="px-8 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 rounded-xl shadow-lg"
                      >
                        {loading ? (
                          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        ) : (
                          <Send className="w-5 h-5" />
                        )}
                      </Button>
                    </div>

                    {/* Commandes rapides modernes */}
                    <div className="space-y-3">
                      <p className="text-sm font-medium text-gray-700 flex items-center">
                        <Sparkles className="w-4 h-4 mr-2 text-blue-500" />
                        Commandes rapides :
                      </p>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                        {quickCommands.map((cmd) => (
                          <Button
                            key={cmd.text}
                            variant="outline"
                            size="sm"
                            onClick={() => setTextCommand(cmd.text)}
                            disabled={loading}
                            className="justify-start bg-white/50 hover:bg-white/80 border-gray-200 hover:border-blue-300 rounded-lg transition-all duration-200"
                          >
                            <span className="mr-2">{cmd.icon}</span>
                            {cmd.text.replace(/[👋📅👤🏥💰💊🛏️❓]/gu, "")}
                          </Button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Commande actuelle avec design moderne */}
                {currentCommand && (
                  <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200 shadow-md">
                    <CardContent className="pt-4">
                      <div className="flex items-start space-x-3">
                        <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
                          <UserIcon className="w-4 h-4 text-white" />
                        </div>
                        <div>
                          <p className="text-sm text-blue-600 font-medium">Dernière commande :</p>
                          <p className="font-medium text-blue-800">{currentCommand}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Statistiques rapides enrichies */} 
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {/* Rendez-vous */}
                  <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-4 rounded-xl border border-green-200">
                    <div className="flex items-center space-x-2">
                      <Calendar className="w-5 h-5 text-green-600" />
                      <div>
                        <p className="text-sm text-green-600 font-medium">RDV</p>
                        <p className="text-lg font-bold text-green-800">{rendezVous.length}</p>
                      </div>
                    </div>
                  </div>

                  {/* Patients */}
                  <div className="bg-gradient-to-r from-blue-50 to-cyan-50 p-4 rounded-xl border border-blue-200">
                    <div className="flex items-center space-x-2">
                      <UserIcon className="w-5 h-5 text-blue-600" />
                      <div>
                        <p className="text-sm text-blue-600 font-medium">Patients</p>
                        <p className="text-lg font-bold text-blue-800">{patients.length}</p>
                      </div>
                    </div>
                  </div>

                  {/* Hospitalisés */}
                  <div className="bg-gradient-to-r from-orange-50 to-amber-50 p-4 rounded-xl border border-orange-200">
                    <div className="flex items-center space-x-2">
                      <Building2 className="w-5 h-5 text-orange-600" />
                      <div>
                        <p className="text-sm text-orange-600 font-medium">Hospitalisés</p>
                        <p className="text-lg font-bold text-orange-800">{hospitalisations.length}</p>
                      </div>
                    </div>
                  </div>

                  {/* Factures */}
                  <div className="bg-gradient-to-r from-purple-50 to-violet-50 p-4 rounded-xl border border-purple-200">
                    <div className="flex items-center space-x-2">
                      <CreditCard className="w-5 h-5 text-purple-600" />
                      <div>
                        <p className="text-sm text-purple-600 font-medium">Factures</p>
                        <p className="text-lg font-bold text-purple-800">{factures.length}</p>
                      </div>
                    </div>
                  </div>

                  {/* Capacité Lits */}
                  <div className="bg-gradient-to-r from-pink-50 to-rose-50 p-4 rounded-xl border border-pink-200">
                    <div className="flex items-center space-x-2">
                      <Bed className="w-5 h-5 text-pink-600" />
                      <div>
                        <p className="text-sm text-pink-600 font-medium">Capacité Lits</p>
                        <p className="text-lg font-bold text-pink-800">
                          {blocsStats.length > 0
                            ? Math.round(
                                (blocsStats.reduce((sum, b) => sum + b.disponibles, 0) /
                                  blocsStats.reduce((sum, b) => sum + b.total, 0)) * 100
                              )
                            : 0}%
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Urgences */}
                  <div className="bg-gradient-to-r from-red-50 to-orange-50 p-4 rounded-xl border border-red-200">
                    <div className="flex items-center space-x-2">
                      <Zap className="w-5 h-5 text-red-600" />
                      <div>
                        <p className="text-sm text-red-600 font-medium">Urgences</p>
                        <p className="text-lg font-bold text-red-800">
                          {hospitalisations.filter((h) => h.statut?.toLowerCase() === "urgence").length}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Pharmacie */}
                  <div className="col-span-2 md:col-span-2 lg:col-span-6 bg-gradient-to-r from-yellow-50 to-amber-50 p-4 rounded-xl border border-yellow-200">
                    <div className="flex items-center space-x-2 mb-2">
                      <Package className="w-5 h-5 text-yellow-600" />
                      <p className="text-sm text-yellow-600 font-medium">Pharmacie (stocks bas)</p>
                    </div>
                    <ul className="space-y-1 text-sm text-yellow-800">
                      {medicaments
                        .sort((a, b) => a.stock - b.stock)
                        .slice(0, 3)
                        .map((med) => (
                          <li key={med.id}>
                            {med.nom} – <span className="font-bold">{med.stock}</span> unités
                          </li>
                        ))}
                      {medicaments.length === 0 && <li>Aucun médicament enregistré</li>}
                    </ul>
                  </div>
                </div>

              </CardContent>
            </Card>

            {/* Historique conversationnel moderne */}
            {commands.length > 0 && (
              <Card className="bg-white/80 backdrop-blur-sm shadow-xl border-0">
                <CardHeader className="bg-gradient-to-r from-gray-600 to-gray-700 text-white rounded-t-lg">
                  <CardTitle className="flex items-center space-x-2">
                    <History className="w-5 h-5" />
                    <span>Historique des Conversations</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <ScrollArea className="h-80">
                    {commands.map((cmd) => (
                      <div key={cmd.id} className="mb-6 last:mb-0">
                        <div className="flex justify-between items-center mb-3">
                          <Badge
                            variant="outline"
                            className={`${
                              cmd.type === "planning"
                                ? "bg-green-50 text-green-700 border-green-200"
                                : cmd.type === "patient"
                                  ? "bg-blue-50 text-blue-700 border-blue-200"
                                  : cmd.type === "hospitalisation"
                                    ? "bg-orange-50 text-orange-700 border-orange-200"
                                    : cmd.type === "facturation"
                                      ? "bg-purple-50 text-purple-700 border-purple-200"
                                      : cmd.type === "stock"
                                        ? "bg-pink-50 text-pink-700 border-pink-200"
                                        : cmd.type === "help"
                                          ? "bg-gray-50 text-gray-700 border-gray-200"
                                          : "bg-red-50 text-red-700 border-red-200"
                            }`}
                          >
                            {cmd.type}
                          </Badge>
                          <span className="text-xs text-gray-500">{new Date(cmd.timestamp).toLocaleTimeString()}</span>
                        </div>
                        <div className="space-y-3">
                          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-xl border-l-4 border-blue-400">
                            <div className="flex items-start space-x-3">
                              <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
                                <UserIcon className="w-3 h-3 text-white" />
                              </div>
                              <div>
                                <p className="text-sm font-medium text-blue-700">Vous :</p>
                                <p className="text-sm text-blue-800">{cmd.texteCommande}</p>
                              </div>
                            </div>
                          </div>
                          <div className="bg-gradient-to-r from-gray-50 to-gray-100 p-4 rounded-xl border-l-4 border-gray-400">
                            <div className="flex items-start space-x-3">
                              <div className="w-6 h-6 bg-gray-500 rounded-full flex items-center justify-center flex-shrink-0">
                                <Brain className="w-3 h-3 text-white" />
                              </div>
                              <div>
                                <p className="text-sm font-medium text-gray-700">Assistant IA :</p>
                                <div className="text-sm text-gray-800 whitespace-pre-line">{cmd.reponse}</div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </ScrollArea>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="facturation">
            <ModernFacturationTab activeTab={activeTab} />
          </TabsContent>


          <TabsContent value="paiements">
            <ModernPaiementsTab activeTab={activeTab} />
          </TabsContent>
          
        </Tabs>
      </div>
    </div>
  )
}

function ModernAuthScreen({
  onLogin,
  onRegister,
  checkNomDisponible,
  loading,
}: {
  onLogin: (credentials: { nom: string; motDePasse: string }) => void
  onRegister: (registerData: {
    nom: string
    motDePasse: string
    confirmMotDePasse: string
    role: string
    email?: string
    telephone?: string
  }) => Promise<boolean>
  checkNomDisponible: (nom: string) => Promise<boolean>
  loading: boolean
}) {
  const [mode, setMode] = useState<"login" | "register">("login")
  const [loginCredentials, setLoginCredentials] = useState({ nom: "", motDePasse: "" })
  const [registerData, setRegisterData] = useState({
    nom: "",
    motDePasse: "",
    confirmMotDePasse: "",
    role: "utilisateur",
    email: "",
    telephone: "",
  })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [nomDisponible, setNomDisponible] = useState<boolean | null>(null)
  const [checkingNom, setCheckingNom] = useState(false)

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    onLogin(loginCredentials)
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    const success = await onRegister(registerData)
    if (success) {
      setMode("login")
      setLoginCredentials({ nom: registerData.nom, motDePasse: "" })
      setRegisterData({
        nom: "",
        motDePasse: "",
        confirmMotDePasse: "",
        role: "utilisateur",
        email: "",
        telephone: "",
      })
    }
  }

  const checkNom = async (nom: string) => {
    if (nom.length < 3) {
      setNomDisponible(null)
      return
    }
    setCheckingNom(true)
    const disponible = await checkNomDisponible(nom)
    setNomDisponible(disponible)
    setCheckingNom(false)
  }

  useEffect(() => {
    if (registerData.nom && mode === "register") {
      const timer = setTimeout(() => checkNom(registerData.nom), 500)
      return () => clearTimeout(timer)
    }
  }, [registerData.nom, mode])

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex flex-col justify-between p-4">
    {/* Contenu centré */}
    <div className="flex flex-1 items-center justify-center">
        <Card className="w-full max-w-md bg-white/80 backdrop-blur-sm shadow-2xl border-0">
          <CardHeader className="text-center bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-t-lg">
            <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
              {mode === "login" ? (
                <Brain className="w-10 h-10 text-white" />
              ) : (
                <UserPlus className="w-10 h-10 text-white" />
              )}
            </div>
            <CardTitle className="text-2xl">
              {mode === "login" ? "Connexion à votre espace santé" : "Créer un compte hospitalier"}
            </CardTitle>
            <CardDescription className="text-blue-100">
              {mode === "login"
                ? "Gestion hospitalière complète avec assistance vocale"
                : "Rejoignez la plateforme de gestion hospitalière"}
            </CardDescription>
          </CardHeader>
          <CardContent className="p-8">
            {mode === "login" ? (
              <form onSubmit={handleLogin} className="space-y-6">
                <div>
                  <label className="text-sm font-medium text-gray-700 flex items-center mb-2">
                    <UserIcon className="w-4 h-4 mr-2" />
                    Nom d'utilisateur
                  </label>
                  <Input
                    type="text"
                    value={loginCredentials.nom}
                    onChange={(e) => setLoginCredentials({ ...loginCredentials, nom: e.target.value })}
                    placeholder="Nom"
                    className="bg-white/50 backdrop-blur-sm border-gray-200 focus:border-blue-400 focus:ring-blue-400 rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 flex items-center mb-2">
                    <span className="w-4 h-4 mr-2">🔒</span>
                    Mot de passe
                  </label>
                  <Input
                    type="password"
                    value={loginCredentials.motDePasse}
                    onChange={(e) => setLoginCredentials({ ...loginCredentials, motDePasse: e.target.value })}
                    placeholder="Mot de passe"
                    className="bg-white/50 backdrop-blur-sm border-gray-200 focus:border-blue-400 focus:ring-blue-400 rounded-lg"
                    required
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 rounded-lg shadow-lg py-3"
                  disabled={loading}
                >
                  {loading ? (
                    <div className="flex items-center space-x-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>Connexion...</span>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-2">
                      <Sparkles className="w-4 h-4" />
                      <span>Se connecter</span>
                    </div>
                  )}
                </Button>

                <div className="text-center">
                  <Button
                    type="button"
                    variant="link"
                    onClick={() => setMode("register")}
                    className="text-blue-600 hover:text-blue-700"
                  >
                    <UserPlus className="w-4 h-4 mr-2" />
                    Créer un nouveau compte
                  </Button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-6">
                <div className="flex items-center justify-between mb-4">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setMode("login")}
                    className="flex items-center space-x-2"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Retour</span>
                  </Button>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 flex items-center mb-2">
                    <UserIcon className="w-4 h-4 mr-2" />
                    Nom d'utilisateur *
                  </label>
                  <div className="relative">
                    <Input
                      type="text"
                      value={registerData.nom}
                      onChange={(e) => setRegisterData({ ...registerData, nom: e.target.value })}
                      placeholder="Votre nom d'utilisateur"
                      className="bg-white/50 backdrop-blur-sm border-gray-200 focus:border-blue-400 focus:ring-blue-400 rounded-lg pr-10"
                      required
                    />
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                      {checkingNom ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                      ) : nomDisponible === true ? (
                        <Check className="w-4 h-4 text-green-600" />
                      ) : nomDisponible === false ? (
                        <X className="w-4 h-4 text-red-600" />
                      ) : null}
                    </div>
                  </div>
                  {nomDisponible === false && (
                    <p className="text-xs text-red-600 mt-1">Ce nom d'utilisateur est déjà pris</p>
                  )}
                  {nomDisponible === true && <p className="text-xs text-green-600 mt-1">Nom d'utilisateur disponible</p>}
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 flex items-center mb-2">
                    <span className="w-4 h-4 mr-2">🔒</span>
                    Mot de passe *
                  </label>
                  <div className="relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      value={registerData.motDePasse}
                      onChange={(e) => setRegisterData({ ...registerData, motDePasse: e.target.value })}
                      placeholder="Au moins 4 caractères"
                      className="bg-white/50 backdrop-blur-sm border-gray-200 focus:border-blue-400 focus:ring-blue-400 rounded-lg pr-10"
                      required
                      minLength={4}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 flex items-center pr-3 hover:bg-transparent"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </Button>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 flex items-center mb-2">
                    <span className="w-4 h-4 mr-2">🔒</span>
                    Confirmer le mot de passe *
                  </label>
                  <div className="relative">
                    <Input
                      type={showConfirmPassword ? "text" : "password"}
                      value={registerData.confirmMotDePasse}
                      onChange={(e) => setRegisterData({ ...registerData, confirmMotDePasse: e.target.value })}
                      placeholder="Répétez votre mot de passe"
                      className="bg-white/50 backdrop-blur-sm border-gray-200 focus:border-blue-400 focus:ring-blue-400 rounded-lg pr-10"
                      required
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute inset-y-0 right-0 flex items-center pr-3 hover:bg-transparent"
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </Button>
                  </div>
                  {registerData.confirmMotDePasse && registerData.motDePasse !== registerData.confirmMotDePasse && (
                    <p className="text-xs text-red-600 mt-1">Les mots de passe ne correspondent pas</p>
                  )}
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 flex items-center mb-2">
                    <span className="w-4 h-4 mr-2">👤</span>
                    Rôle
                  </label>
                  <Select
                    value={registerData.role}
                    onValueChange={(value) => setRegisterData({ ...registerData, role: value })}
                  >
                    <SelectTrigger className="bg-white/50 backdrop-blur-sm border-gray-200 focus:border-blue-400">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="utilisateur">Utilisateur</SelectItem>
                      <SelectItem value="medecin">Médecin</SelectItem>
                      <SelectItem value="infirmier">Infirmier</SelectItem>
                      <SelectItem value="admin">Administrateur</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 flex items-center mb-2">
                    <span className="w-4 h-4 mr-2">📧</span>
                    Email (optionnel)
                  </label>
                  <Input
                    type="email"
                    value={registerData.email}
                    onChange={(e) => setRegisterData({ ...registerData, email: e.target.value })}
                    placeholder="votre@email.com"
                    className="bg-white/50 backdrop-blur-sm border-gray-200 focus:border-blue-400 focus:ring-blue-400 rounded-lg"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 flex items-center mb-2">
                    <span className="w-4 h-4 mr-2">📞</span>
                    Téléphone (optionnel)
                  </label>
                  <Input
                    type="tel"
                    value={registerData.telephone}
                    onChange={(e) => setRegisterData({ ...registerData, telephone: e.target.value })}
                    placeholder="06 12 34 56 78"
                    className="bg-white/50 backdrop-blur-sm border-gray-200 focus:border-blue-400 focus:ring-blue-400 rounded-lg"
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 rounded-lg shadow-lg py-3"
                  disabled={loading || !nomDisponible || registerData.motDePasse !== registerData.confirmMotDePasse}
                >
                  {loading ? (
                    <div className="flex items-center space-x-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>Inscription...</span>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-2">
                      <UserPlus className="w-4 h-4" />
                      <span>Créer le compte</span>
                    </div>
                  )}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
      <footer className="mt-6 text-center text-sm text-gray-600">
          <p>Centre Hospitalier Régional Sidi Saïd – Meknès</p>
          <p>© {new Date().getFullYear()} Tous droits réservés</p>
      </footer>
    </div>
  )
}

function ModernFacturationTab({ activeTab }: { activeTab: string }) {
  const [factures, setFactures] = useState<Facture[]>([])
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  const loadFactures = async () => {
    setLoading(true)
    try {
      const response = await fetch("http://localhost:8080/api/data/factures")
      if (response.ok) {
        setFactures(await response.json())
      }
    } catch (error) {
      toast({
        title: "❌ Erreur",
        description: "Impossible de charger les factures",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  // Recharge quand l’onglet devient actif
  useEffect(() => {
    if (activeTab === "facturation") {
      loadFactures()
    }
  }, [activeTab])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement des factures...</p>
        </div>
      </div>
    )
  }

  // Catégorisation
  const facturesPayees = factures.filter((f) => f.statut === "payée")
  const facturesEnvoyees = factures.filter((f) => f.statut === "envoyée")
  const facturesEnCours = factures.filter((f) => f.statut === "en_cours")
  const facturesPartielles = factures.filter((f) => f.statut === "partiellement_payée")
  const facturesEnRetard = factures.filter((f) => f.statut === "en_retard")
  const facturesAnnulees = factures.filter((f) => f.statut === "annulée")

  // ⚡ Ici on prend bien en compte les montants restants
  const totalImpaye = factures.reduce((sum, f) => sum + (f.montantRestant || 0), 0)

  return (
    <div className="space-y-6">
      {/* Statistiques globales */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
          <CardContent className="p-4">
            <p className="text-sm font-medium text-green-600">Payées</p>
            <p className="text-2xl font-bold text-green-800">{facturesPayees.length}</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-yellow-50 to-amber-50 border-yellow-200">
          <CardContent className="p-4">
            <p className="text-sm font-medium text-yellow-600">Envoyées</p>
            <p className="text-2xl font-bold text-yellow-800">{facturesEnvoyees.length}</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
          <CardContent className="p-4">
            <p className="text-sm font-medium text-blue-600">En cours</p>
            <p className="text-2xl font-bold text-blue-800">{facturesEnCours.length}</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-orange-50 to-pink-50 border-orange-200">
          <CardContent className="p-4">
            <p className="text-sm font-medium text-orange-600">Partiellement payées</p>
            <p className="text-2xl font-bold text-orange-800">{facturesPartielles.length}</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-red-50 to-pink-50 border-red-200">
          <CardContent className="p-4">
            <p className="text-sm font-medium text-red-600">En retard</p>
            <p className="text-2xl font-bold text-red-800">{facturesEnRetard.length}</p>
          </CardContent>
        </Card>
      </div>

      {/* Montant impayé global */}
      <Card className="bg-gradient-to-r from-purple-50 to-violet-50 border-purple-200">
        <CardContent className="p-6 flex justify-between items-center">
          <p className="text-lg font-medium text-purple-700">💰 Montant total impayé</p>
          <p className="text-3xl font-bold text-purple-900">{totalImpaye.toFixed(2)} DH</p>
        </CardContent>
      </Card>

      {/* Liste des factures */}
      <Card className="bg-white/80 backdrop-blur-sm shadow-xl border-0">
        <CardHeader className="bg-gradient-to-r from-purple-600 to-violet-600 text-white rounded-t-lg">
          <CardTitle className="flex items-center space-x-2">
            <CreditCard className="w-5 h-5" />
            <span>Liste des Factures</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 space-y-4">
          {factures.map((facture) => (
            <div
              key={facture.id}
              className="bg-gradient-to-r from-gray-50 to-gray-100 p-4 rounded-xl border border-gray-200 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <div className="flex items-center space-x-3">
                    <h3 className="font-bold text-lg">{facture.numeroFacture}</h3>
                    <Badge
                      className={`${
                        facture.statut === "payée"
                          ? "bg-green-100 text-green-800 border-green-200"
                          : facture.statut === "envoyée"
                          ? "bg-yellow-100 text-yellow-800 border-yellow-200"
                          : facture.statut === "en_cours"
                          ? "bg-blue-100 text-blue-800 border-blue-200"
                          : facture.statut === "partiellement_payée"
                          ? "bg-orange-100 text-orange-800 border-orange-200"
                          : facture.statut === "en_retard"
                          ? "bg-red-100 text-red-800 border-red-200"
                          : "bg-gray-100 text-gray-800 border-gray-200"
                      }`}
                    >
                      {facture.statut === "payée"
                        ? "✅ Payée"
                        : facture.statut === "envoyée"
                        ? "📤 Envoyée"
                        : facture.statut === "en_cours"
                        ? "⏳ En cours"
                        : facture.statut === "partiellement_payée"
                        ? "💸 Partiellement payée"
                        : facture.statut === "en_retard"
                        ? "⏰ En retard"
                        : "❌ Annulée"}
                    </Badge>
                  </div>
                  <p className="text-gray-700">
                    {facture.patient.nomComplet || `${facture.patient.prenom} ${facture.patient.nom}`}
                  </p>
                  <p className="text-sm text-gray-600">
                    {facture.typeFacture} - {new Date(facture.dateFacture).toLocaleDateString()}
                  </p>
                  {/* Affichage des montants détaillés */}
                  <p className="text-sm text-gray-500">
                    Total : {facture.montantTTC.toFixed(2)} DH | Payé :{" "}
                    {facture.montantPaye?.toFixed(2) ?? "0.00"} DH | Restant :{" "}
                    {facture.montantRestant?.toFixed(2) ?? "0.00"} DH
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-gray-800">{facture.montantRestant.toFixed(2)} DH</p>
                </div>
              </div>
            </div>
          ))}

          {factures.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <CreditCard className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>Aucune facture enregistrée</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}



function ModernPaiementsTab({ activeTab }: { activeTab: string }) {
  const [factures, setFactures] = useState<Facture[]>([])
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  const loadPaiements = async () => {
    setLoading(true)
    try {
      const response = await fetch("http://localhost:8080/api/data/factures") 
      // ⚠️ Ici je garde /factures car ton calcul de paiements dépend des factures (montantPaye / montantRestant).
      if (response.ok) {
        setFactures(await response.json())
      }
    } catch (error) {
      toast({
        title: "❌ Erreur",
        description: "Impossible de charger les paiements",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  // Recharge quand on active l’onglet
  useEffect(() => {
    if (activeTab === "paiements") {
      loadPaiements()
    }
  }, [activeTab])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement des paiements...</p>
        </div>
      </div>
    )
  }

  // ⚡ Calcul précis avec montantPaye et montantRestant
  const montantPaye = factures.reduce((sum, f) => sum + (f.montantPaye || 0), 0)
  const montantImpaye = factures.reduce((sum, f) => sum + (f.montantRestant || 0), 0)

  const tauxRecouvrement =
    montantPaye + montantImpaye > 0
      ? ((montantPaye / (montantPaye + montantImpaye)) * 100).toFixed(1)
      : "0.0"

  // Factures à relancer (celles avec un montant restant > 0)
  const facturesImpayees = factures.filter((f) => f.montantRestant > 0)

  return (
    <div className="space-y-6">
      {/* Statistiques des paiements */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
          <CardContent className="p-6">
            <div className="flex items-center space-x-3">
              <DollarSign className="w-8 h-8 text-green-600" />
              <div>
                <p className="text-sm text-green-600 font-medium">Montant Payé</p>
                <p className="text-2xl font-bold text-green-800">{montantPaye.toFixed(2)} DH</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-red-50 to-pink-50 border-red-200">
          <CardContent className="p-6">
            <div className="flex items-center space-x-3">
              <AlertDescription className="w-8 h-8 text-red-600" />
              <div>
                <p className="text-sm text-red-600 font-medium">Montant Impayé</p>
                <p className="text-2xl font-bold text-red-800">{montantImpaye.toFixed(2)} DH</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-blue-50 to-cyan-50 border-blue-200">
          <CardContent className="p-6">
            <div className="flex items-center space-x-3">
              <CreditCard className="w-8 h-8 text-blue-600" />
              <div>
                <p className="text-sm text-blue-600 font-medium">Taux de Recouvrement</p>
                <p className="text-2xl font-bold text-blue-800">{tauxRecouvrement}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Factures en attente */}
      <Card className="bg-white/80 backdrop-blur-sm shadow-xl border-0">
        <CardHeader className="bg-gradient-to-r from-red-600 to-pink-600 text-white rounded-t-lg">
          <CardTitle className="flex items-center space-x-2">
            <DollarSign className="w-5 h-5" />
            <span>Paiements en Attente</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="space-y-4">
            {facturesImpayees.map((facture) => (
              <div
                key={facture.id}
                className="bg-gradient-to-r from-red-50 to-pink-50 p-4 rounded-xl border border-red-200"
              >
                <div className="flex items-center justify-between">
                  <div className="space-y-2">
                    <h3 className="font-bold text-lg">{facture.numeroFacture}</h3>
                    <p className="text-gray-700">
                      {facture.patient.nomComplet || `${facture.patient.prenom} ${facture.patient.nom}`}
                    </p>
                    <p className="text-sm text-gray-600">
                      Total : {facture.montantTTC.toFixed(2)} DH | Payé : {facture.montantPaye.toFixed(2)} DH | Restant :{" "}
                      {facture.montantRestant.toFixed(2)} DH
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-red-800">{facture.montantRestant.toFixed(2)} DH</p>
                    <Button size="sm" className="mt-2 bg-red-600 hover:bg-red-700">
                      Relancer
                    </Button>
                  </div>
                </div>
              </div>
            ))}
            {facturesImpayees.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <DollarSign className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>✅ Tous les paiements sont à jour !</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

