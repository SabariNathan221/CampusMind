"use client"

import { useState } from "react"
import { Sidebar } from "@/components/dashboard/sidebar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Wrench,
  Sparkles,
  Bot,
  Zap,
  FileText,
  Check,
  Plus,
  Trash2,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useStore, CustomOperation, CustomOperationField } from "@/lib/data/store"
import { useToast } from "@/components/ui/use-toast"
import { useRouter } from "next/navigation"

const presets = [
  { label: "Hostel Management", name: "Hostel Agent", purpose: "Manage hostel room allocation, mess schedules, and student complaints" },
  { label: "Library Agent", name: "Library Assistant", purpose: "Handle book reservations, due dates, fines, and digital resources" },
  { label: "Exam Scheduler", name: "Exam Coordinator", purpose: "Schedule exams, assign invigilators, and manage exam halls" },
  { label: "Placement Agent", name: "Placement Officer", purpose: "Track company visits, student applications, and placement statistics" },
]

export default function AgentBuilderPage() {
  const { addCustomAgent } = useStore()
  const { toast } = useToast()
  const router = useRouter()

  const [purpose, setPurpose] = useState("")
  const [agentName, setAgentName] = useState("")
  const [operations, setOperations] = useState<CustomOperation[]>([])
  
  // Temp state for adding a new operation
  const [newOpName, setNewOpName] = useState("")
  const [newOpFields, setNewOpFields] = useState<CustomOperationField[]>([
    { name: "Name", type: "text" }
  ])

  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedAgent, setGeneratedAgent] = useState<{
    name: string
    capabilities: string[]
    instructions: string
    operations: CustomOperation[]
  } | null>(null)

  const handleAddOperation = () => {
    if (!newOpName.trim() || newOpFields.length === 0) return
    setOperations(prev => [...prev, { name: newOpName, fields: [...newOpFields] }])
    setNewOpName("")
    setNewOpFields([{ name: "", type: "text" }])
  }

  const handleGenerate = () => {
    if (!purpose.trim() || !agentName.trim()) {
      toast({
        title: "Missing Information",
        description: "Please provide both an agent purpose and a name.",
        variant: "destructive"
      })
      return
    }
    
    setIsGenerating(true)
    const name = agentName
    const ops = [...operations]

    
    setTimeout(() => {
      setGeneratedAgent({
        name,
        operations: ops,
        capabilities: [
          `Manage ${purpose.toLowerCase().split(" ")[0]} records and data`,
          "Generate comprehensive reports and analytics",
          "Respond to natural language queries",
          "Integrate with existing university systems",
          "Send automated alerts and notifications",
        ],
        instructions: `You are the ${name} for DRS². Your primary responsibility is to ${purpose.toLowerCase()}. You should respond to queries professionally, provide accurate data, and suggest improvements when possible. Always maintain data privacy and follow university policies.`,
      })
      setIsGenerating(false)
      
      
      setTimeout(() => {
        const previewElement = document.getElementById('agent-preview-section')
        previewElement?.scrollIntoView({ behavior: 'smooth' })
      }, 100)
    }, 1500)
  }

  const handleCreate = () => {
    if (!generatedAgent) return

    const newAgent = addCustomAgent({
      name: generatedAgent.name,
      capabilities: generatedAgent.capabilities,
      instructions: generatedAgent.instructions,
      iconName: "Bot",
      operations: generatedAgent.operations
    })

    toast({
      title: "Agent Created Successfully",
      description: `${generatedAgent.name} has been added to the control center.`,
    })

    setGeneratedAgent(null)
    setPurpose("")
    router.push(`/agents/${newAgent.id}`)
  }

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      
      <main className="ml-64 min-h-screen">
        {}
        <header className="glass-card border-b border-border/50 px-8 py-6">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary/20 glow-blue">
              <Wrench className="h-7 w-7 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Agent Builder</h1>
              <p className="text-muted-foreground">
                Create custom AI agents for any university operation.
              </p>
            </div>
          </div>
        </header>

        {}
        <div className="p-8">
          <div className="max-w-4xl mx-auto">
            {}
            <div className="glass-card rounded-xl p-8 mb-8">
              <div className="flex items-center gap-3 mb-6">
                <Sparkles className="h-6 w-6 text-primary" />
                <h2 className="text-xl font-semibold text-foreground">Define Your Agent</h2>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-foreground mb-2">
                  Agent Purpose
                </label>
                <Textarea
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  placeholder="Describe what you want your agent to do... e.g., 'Manage hostel room allocation and track student complaints'"
                  className="min-h-32 bg-secondary/50 border-border/50 focus:border-primary"
                />
              </div>

              {}
              <div className="mb-6">
                <p className="text-sm text-muted-foreground mb-3">Or choose a preset:</p>
                <div className="flex flex-wrap gap-2">
                  {presets.map((preset) => (
                    <button
                      key={preset.label}
                      onClick={() => {
                        setPurpose(preset.purpose)
                        setAgentName(preset.name)
                      }}
                      className={cn(
                        "rounded-full border px-4 py-2 text-sm transition-all",
                        purpose === preset.purpose
                          ? "border-primary bg-primary/20 text-primary"
                          : "border-border/50 text-muted-foreground hover:border-primary/50 hover:text-primary"
                      )}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-foreground mb-2">
                  Agent Name
                </label>
                <Input
                  value={agentName}
                  onChange={(e) => setAgentName(e.target.value)}
                  placeholder="e.g. Library Assistant"
                  className="bg-secondary/50 border-border/50 focus:border-primary"
                />
              </div>

              <div className="mb-6 border-t border-border/50 pt-6">
                <div className="flex items-center gap-3 mb-4">
                  <FileText className="h-5 w-5 text-primary" />
                  <h3 className="text-lg font-medium text-foreground">Data Operations & Tables</h3>
                </div>
                <p className="text-sm text-muted-foreground mb-4">
                  Define what kind of structured data this agent will manage. For each operation, specify the fields needed.
                </p>

                {}
                {operations.length > 0 && (
                  <div className="space-y-3 mb-6">
                    {operations.map((op, idx) => (
                      <div key={idx} className="flex flex-col gap-2 rounded-lg bg-secondary/30 border border-border/50 p-4 relative">
                        <button 
                          onClick={() => setOperations(ops => ops.filter((_, i) => i !== idx))}
                          className="absolute right-3 top-3 text-muted-foreground hover:text-red-500 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                        <span className="font-semibold text-foreground">{op.name}</span>
                        <div className="flex flex-wrap gap-2 mt-2">
                          {op.fields.map((f, i) => (
                            <span key={i} className="text-xs rounded border border-primary/20 bg-primary/10 px-2 py-1 text-primary">
                              {f.name} ({f.type})
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {}
                <div className="rounded-xl border border-primary/30 bg-primary/5 p-5">
                  <h4 className="text-sm font-medium text-foreground mb-4">Add New Operation</h4>
                  <div className="mb-4">
                    <label className="block text-xs text-muted-foreground mb-1">Operation Name (e.g. "Library Books")</label>
                    <Input
                      value={newOpName}
                      onChange={(e) => setNewOpName(e.target.value)}
                      placeholder="Enter operation name..."
                      className="bg-background border-border/50 focus:border-primary"
                    />
                  </div>
                  
                  <div className="mb-2">
                    <label className="block text-xs text-muted-foreground mb-1">Fields for {newOpName || "this operation"}</label>
                    {newOpFields.map((field, index) => (
                      <div key={index} className="flex items-center gap-2 mb-2">
                        <Input
                          value={field.name}
                          onChange={(e) => {
                            const updated = [...newOpFields]
                            updated[index].name = e.target.value
                            setNewOpFields(updated)
                          }}
                          placeholder="Field name (e.g. Title)"
                          className="bg-background border-border/50 focus:border-primary flex-1"
                        />
                        <select
                          value={field.type}
                          onChange={(e) => {
                            const updated = [...newOpFields]
                            updated[index].type = e.target.value as "text" | "number" | "date"
                            setNewOpFields(updated)
                          }}
                          className="rounded-md border border-border/50 bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                        >
                          <option value="text">Text / String</option>
                          <option value="number">Number</option>
                          <option value="date">Date</option>
                        </select>
                        <button
                          onClick={() => {
                            setNewOpFields(fields => fields.filter((_, i) => i !== index))
                          }}
                          className="p-2 text-muted-foreground hover:text-red-500 transition-colors"
                          disabled={newOpFields.length <= 1}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => setNewOpFields(prev => [...prev, { name: "", type: "text" }])}
                      className="mt-2 text-xs border-dashed border-primary/50 text-primary hover:bg-primary/10"
                    >
                      <Plus className="h-3 w-3 mr-1" /> Add Field
                    </Button>
                  </div>

                  <div className="mt-6 flex justify-end flex-wrap gap-2 text-right">
                    <Button 
                      variant="secondary"
                      onClick={handleAddOperation}
                      disabled={!newOpName.trim() || newOpFields.some(f => !f.name.trim())}
                      className="bg-primary text-white hover:bg-primary/90"
                    >
                      Save Operation
                    </Button>
                  </div>
                </div>
              </div>

              <Button
                onClick={handleGenerate}
                disabled={!purpose.trim() || !agentName.trim() || isGenerating}
                className="w-full bg-primary hover:bg-primary/90 glow-blue transition-all mt-4"
              >
                {isGenerating ? (
                  <>
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent mr-2" />
                    Generating Agent...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 mr-2" />
                    Generate Agent Preview
                  </>
                )}
              </Button>
            </div>

            {}
            {generatedAgent && (
              <div id="agent-preview-section" className="glass-card rounded-xl p-8 border-glow-blue animate-in fade-in slide-in-from-bottom-4 duration-500 scroll-mt-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/20 glow-blue">
                    <Bot className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-foreground">{generatedAgent.name}</h3>
                    <p className="text-sm text-muted-foreground">AI-Generated Agent</p>
                  </div>
                </div>

                {}
                {generatedAgent.operations.length > 0 && (
                  <div className="mb-6">
                    <div className="flex items-center gap-2 mb-3">
                      <Zap className="h-4 w-4 text-primary" />
                      <h4 className="text-sm font-medium text-foreground">Data Operations</h4>
                    </div>
                    <div className="flex flex-wrap gap-3">
                      {generatedAgent.operations.map((op, i) => (
                        <div key={i} className="rounded-lg bg-secondary/30 px-4 py-2 border border-border/50">
                          <span className="text-sm font-semibold text-foreground block">{op.name}</span>
                          <span className="text-[10px] text-muted-foreground uppercase">{op.fields.length} Fields Defined</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {}
                <div className="mb-6">
                  <div className="flex items-center gap-2 mb-3">
                    <Zap className="h-4 w-4 text-primary" />
                    <h4 className="text-sm font-medium text-foreground">Capabilities</h4>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {generatedAgent.capabilities.map((cap, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-2 rounded-lg bg-secondary/30 px-3 py-2"
                      >
                        <Check className="h-4 w-4 text-green-500 shrink-0" />
                        <span className="text-sm text-muted-foreground">{cap}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {}
                <div className="mb-6">
                  <div className="flex items-center gap-2 mb-3">
                    <FileText className="h-4 w-4 text-primary" />
                    <h4 className="text-sm font-medium text-foreground">Instructions</h4>
                  </div>
                  <div className="rounded-lg bg-secondary/30 p-4">
                    <p className="text-sm text-muted-foreground font-mono leading-relaxed">
                      {generatedAgent.instructions}
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <Button
                    onClick={handleCreate}
                    className="flex-1 bg-green-600 hover:bg-green-700"
                  >
                    <Check className="h-4 w-4 mr-2" />
                    Create AI Agent
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setGeneratedAgent(null)}
                    className="border-border/50"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
