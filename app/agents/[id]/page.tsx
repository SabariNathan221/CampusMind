"use client"

import { useState, useMemo, use } from "react"
import { useRouter } from "next/navigation"
import { AgentWorkspace } from "@/components/agents/agent-workspace"
import { DataTable } from "@/components/agents/data-table"
import { Modal } from "@/components/ui/modal"
import { useStore, CustomOperationField } from "@/lib/data/store"
import { routeQuery } from "@/lib/utils/agent-router"
import { useToast } from "@/components/ui/use-toast"
import {
  Users,
  Plus,
  Edit,
  Trash2,
  AlertCircle,
  Database,
  LayoutGrid
} from "lucide-react"
import { cn } from "@/lib/utils"


function DynamicForm({
  fields,
  initialData,
  onSubmit,
  onCancel,
  submitLabel
}: {
  fields: CustomOperationField[]
  initialData?: Record<string, unknown>
  onSubmit: (data: Record<string, unknown>) => void
  onCancel: () => void
  submitLabel: string
}) {
  const [formData, setFormData] = useState<Record<string, unknown>>(initialData || {})

  const handleChange = (name: string, value: string | number) => {
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {fields.map(f => (
          <div key={f.name}>
            <label className="block text-xs text-muted-foreground mb-1">{f.name}</label>
            <input
              type={f.type === "number" ? "number" : f.type === "date" ? "date" : "text"}
              value={(formData[f.name] as string | number) || ""}
              onChange={e => handleChange(f.name, f.type === "number" ? Number(e.target.value) : e.target.value)}
              className="w-full rounded-lg bg-secondary/50 border border-border/50 px-3 py-2 text-sm text-foreground outline-none focus:border-primary/50"
              placeholder={`Enter ${f.name.toLowerCase()}`}
            />
          </div>
        ))}
      </div>
      <div className="flex gap-3 justify-end pt-4">
        <button onClick={onCancel} className="rounded-lg border border-border/50 px-4 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
          Cancel
        </button>
        <button
          onClick={() => onSubmit(formData)}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90 transition-colors"
        >
          {submitLabel}
        </button>
      </div>
    </div>
  )
}

export default function CustomAgentPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params)
  const id = resolvedParams.id
  
  const {
    students,
    faculty,
    courses,
    attendance,
    addAuditLog,
    customAgents,
    customRecords,
    addCustomRecord,
    updateCustomRecord,
    deleteCustomRecord,
    deleteCustomAgent
  } = useStore()

  const router = useRouter()
  const { toast } = useToast()

  const agent = customAgents.find(a => a.id === id)

  
  const [activeTab, setActiveTab] = useState<number>(0)
  
  
  const [modalType, setModalType] = useState<"create" | "update" | "delete" | "delete_agent" | null>(null)
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null)

  const activeOperation = agent?.operations?.[activeTab]

  const displayRecords = useMemo(() => {
    if (!activeOperation) return []
    return customRecords.filter(r => r.operationId === `${agent.id}-${activeOperation.name}`)
  }, [customRecords, agent, activeOperation])

  const selectedRecord = useMemo(() => {
    if (!selectedRecordId) return null
    return customRecords.find(r => r.id === selectedRecordId)
  }, [selectedRecordId, customRecords])

  if (!agent) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-8">
        <div className="glass-card flex flex-col items-center justify-center rounded-xl p-12 text-center">
          <AlertCircle className="mb-4 h-12 w-12 text-destructive" />
          <h2 className="mb-2 text-2xl font-bold">Agent Not Found</h2>
          <p className="text-muted-foreground">The AI agent "{id}" does not exist or has been removed.</p>
        </div>
      </div>
    )
  }

  
  const handleChat = async (query: string) => {
    
    const agentRecords = customRecords.filter(r => r.operationId.startsWith(`${agent.id}-`))
    
    
    const result = await routeQuery(
      query,
      { students, faculty, courses, attendance, customRecords: agentRecords },
      agent.instructions
    )

    
    addAuditLog({
      action: `${agent.name} Query Executed`,
      description: `User queried ${agent.name}:\n"${query}"`,
      agent: agent.name,
      user: "Admin",
      type: "analytics",
      iconName: agent.iconName || "Bot"
    })

    return result
  }

  
  if (!agent.operations || agent.operations.length === 0) {
    return (
      <AgentWorkspace
        title={agent.name}
        description={`Custom legacy agent for: ${agent.instructions}`}
        icon={Database}
        actions={[]}
        suggestedQueries={["Summarize your capabilities."]}
        variant="cyan"
        onQuery={handleChat}
      >
        <div className="rounded-xl border border-border/50 bg-secondary/20 p-8 text-center text-muted-foreground flex flex-col items-center">
          <Database className="h-12 w-12 mb-4 text-primary/40" />
          <h3 className="text-lg font-medium text-foreground mb-2">No Operations Defined</h3>
          <p>This agent was created without specific data operation schemas. It can only function as a conversational assistant.</p>
        </div>
      </AgentWorkspace>
    )
  }

  
  const actions = activeOperation ? [
    {
      label: `Add ${activeOperation.name} Record`,
      icon: Plus,
      onClick: () => {
        setSelectedRecordId(null)
        setModalType("create")
      },
    },
    {
      label: "View All Records",
      icon: LayoutGrid,
      onClick: () => {},
    },
    {
      label: "Delete Agent",
      icon: Trash2,
      variant: "destructive" as const,
      onClick: () => setModalType("delete_agent"),
    }
  ] : []

  
  const columns = activeOperation ? [
    { key: "id" as const, label: "Record ID", sortable: true },
    ...activeOperation.fields.map(f => ({
      key: f.name as string,
      label: f.name,
      sortable: true
    })),
    
    {
      key: "actions" as const,
      label: "Actions",
      sortable: false,
      render: (_: unknown, row: any) => (
        <div className="flex gap-2 justify-end">
          <button
            onClick={() => { setSelectedRecordId(row.id); setModalType("update") }}
            className="p-1 text-muted-foreground hover:text-primary transition-colors"
          >
            <Edit className="h-4 w-4" />
          </button>
          <button
             onClick={() => { setSelectedRecordId(row.id); setModalType("delete") }}
             className="p-1 text-muted-foreground hover:text-red-500 transition-colors"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      )
    }
  ] : []

  return (
    <>
      <AgentWorkspace
        title={agent.name}
        description="Interact with the agent and manage its linked structured data operations."
        icon={Users}
        actions={actions}
        suggestedQueries={[
          `Show me all ${activeOperation?.name}`,
          `Generate summary of records`
        ]}
        variant="cyan"
        onQuery={handleChat}
      >
        <div className="flex flex-col h-full space-y-4">
          {}
          {agent.operations.length > 1 && (
            <div className="flex gap-2 border-b border-border/50 pb-2">
              {agent.operations.map((op, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveTab(idx)}
                  className={cn(
                    "px-4 py-2 text-sm font-medium rounded-t-lg border-b-2 transition-colors",
                    activeTab === idx 
                      ? "border-primary text-primary bg-primary/10" 
                      : "border-transparent text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
                  )}
                >
                  {op.name}
                </button>
              ))}
            </div>
          )}

          {activeOperation && (
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
              <DataTable
                title={`${activeOperation.name} Data`}
                data={displayRecords.map(r => ({ ...r, actions: null }))}
                columns={columns as any}
                searchPlaceholder={`Search ${activeOperation.name}...`}
                onExport={() => {
                   toast({ title: "Export Scheduled", description: "CSV export is downloading.", variant: "default" })
                }}
              />
            </div>
          )}
        </div>
      </AgentWorkspace>

      {}
      {activeOperation && (
        <Modal 
          open={modalType === "create"} 
          onClose={() => setModalType(null)} 
          title={`Add ${activeOperation.name} Record`}
        >
          <DynamicForm
            fields={activeOperation.fields}
            submitLabel="Create Record"
            onCancel={() => setModalType(null)}
            onSubmit={(data) => {
              addCustomRecord({
                operationId: `${agent.id}-${activeOperation.name}`,
                ...data
              })
              addAuditLog({
                action: `${activeOperation.name} Created`,
                description: `Created new record in ${agent.name}`,
                agent: agent.name,
                user: "Admin",
                type: "create",
                iconName: "FileText"
              })
              toast({ title: "Success", description: "Record successfully added." })
              setModalType(null)
            }}
          />
        </Modal>
      )}

      {activeOperation && selectedRecordId && (
        <Modal 
          open={modalType === "update"} 
          onClose={() => setModalType(null)} 
          title={`Update ${activeOperation.name} Record`}
        >
          <DynamicForm
            fields={activeOperation.fields}
            initialData={selectedRecord || {}}
            submitLabel="Save Changes"
            onCancel={() => setModalType(null)}
            onSubmit={(data) => {
              updateCustomRecord(selectedRecordId, data)
              addAuditLog({
                action: `${activeOperation.name} Updated`,
                description: `Updated record ID: ${selectedRecordId}`,
                agent: agent.name,
                user: "Admin",
                type: "update",
                iconName: "Edit"
              })
              toast({ title: "Success", description: "Record successfully updated." })
              setModalType(null)
            }}
          />
        </Modal>
      )}

      <Modal 
          open={modalType === "delete"} 
          onClose={() => setModalType(null)} 
          title="Confirm Deletion"
          size="sm"
        >
          <div className="space-y-4">
            <div className="rounded-lg border border-red-500/30 bg-red-500/5 p-4">
              <p className="text-sm font-medium text-red-400">⚠️ Confirm Deletion</p>
              <p className="text-sm text-muted-foreground mt-1">
                Are you sure you want to delete this record?
              </p>
              <p className="text-xs text-red-400 mt-2">This action cannot be undone.</p>
            </div>
            <div className="flex gap-3 justify-end">
              <button 
                onClick={() => setModalType(null)} 
                className="rounded-lg border border-border/50 px-4 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={() => {
                  if (selectedRecordId) {
                    deleteCustomRecord(selectedRecordId)
                    addAuditLog({
                      action: `Record Deleted`,
                      description: `Deleted record ID: ${selectedRecordId} from ${agent.name}`,
                      agent: agent.name,
                      user: "Admin",
                      type: "delete",
                      iconName: "Trash2"
                    })
                    toast({ title: "Record Deleted", description: "Successfully removed." })
                    setModalType(null)
                  }
                }} 
                className="rounded-lg bg-red-500 px-4 py-2 text-sm font-medium text-white hover:bg-red-600 transition-colors"
              >
                Delete Record
              </button>
            </div>
          </div>
        </Modal>

      <Modal 
          open={modalType === "delete_agent"} 
          onClose={() => setModalType(null)} 
          title="Delete AI Agent"
          size="sm"
        >
          <div className="space-y-4">
            <div className="rounded-lg border border-red-500/30 bg-red-500/5 p-4">
              <p className="text-sm font-medium text-red-400">⚠️ Permanent Action</p>
              <p className="text-sm text-muted-foreground mt-1">
                Are you sure you want to delete <strong>{agent.name}</strong>? All its operations and {displayRecords.length} records will be lost forever.
              </p>
            </div>
            <div className="flex gap-3 justify-end">
              <button 
                onClick={() => setModalType(null)} 
                className="rounded-lg border border-border/50 px-4 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={() => {
                  deleteCustomAgent(agent.id)
                  addAuditLog({
                    action: `Agent Deleted`,
                    description: `Deleted custom agent: ${agent.name}`,
                    agent: "System",
                    user: "Admin",
                    type: "delete",
                    iconName: "Bot"
                  })
                  toast({ title: "Agent Removed", description: "The agent was successfully deleted." })
                  router.push("/dashboard")
                }} 
                className="rounded-lg bg-red-500 px-4 py-2 text-sm font-medium text-white hover:bg-red-600 transition-colors"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </Modal>
    </>
  )
}
