import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { PlusIcon, MoreVerticalIcon, TrashIcon, PencilIcon } from "lucide-react"

type SettingsTab = "exam-locations"

const settingsTabs: { id: SettingsTab; label: string }[] = [
  { id: "exam-locations", label: "Exam Locations" },
]

type ExamLocation = {
  id: string
  name: string
  address: string
}

type SettingsViewProps = {
  onBack: () => void
  examLocations: { id: string; name: string; address: string }[]
  onExamLocationsChange: (locations: { id: string; name: string; address: string }[]) => void
}

export function SettingsView({ onBack, examLocations, onExamLocationsChange }: SettingsViewProps) {
  const [activeTab, setActiveTab] = useState<SettingsTab>("exam-locations")
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [editingLocation, setEditingLocation] = useState<ExamLocation | null>(null)
  const [newLocationName, setNewLocationName] = useState("")
  const [newLocationAddress, setNewLocationAddress] = useState("")

  const handleAddExamLocation = () => {
    setShowAddDialog(true)
  }

  const handleSaveExamLocation = () => {
    if (newLocationName && newLocationAddress) {
      const newLocation: ExamLocation = {
        id: crypto.randomUUID(),
        name: newLocationName,
        address: newLocationAddress,
      }
      onExamLocationsChange([...examLocations, newLocation])
      setNewLocationName("")
      setNewLocationAddress("")
      setShowAddDialog(false)
    }
  }

  const handleCancelAddExamLocation = () => {
    setNewLocationName("")
    setNewLocationAddress("")
    setShowAddDialog(false)
  }

  const handleEditExamLocation = (location: ExamLocation) => {
    setEditingLocation(location)
    setNewLocationName(location.name)
    setNewLocationAddress(location.address)
    setShowEditDialog(true)
  }

  const handleSaveEditExamLocation = () => {
    if (editingLocation && newLocationName && newLocationAddress) {
      onExamLocationsChange(
        examLocations.map((loc) =>
          loc.id === editingLocation.id
            ? { ...loc, name: newLocationName, address: newLocationAddress }
            : loc
        )
      )
      setEditingLocation(null)
      setNewLocationName("")
      setNewLocationAddress("")
      setShowEditDialog(false)
    }
  }

  const handleCancelEditExamLocation = () => {
    setEditingLocation(null)
    setNewLocationName("")
    setNewLocationAddress("")
    setShowEditDialog(false)
  }

  const handleDeleteExamLocation = (location: ExamLocation) => {
    onExamLocationsChange(examLocations.filter((loc) => loc.id !== location.id))
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon-sm" onClick={onBack}>
          ←
        </Button>
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          Settings
        </h1>
      </div>

      <div className="flex items-center gap-1 rounded-2xl border border-border p-1 w-fit">
        {settingsTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? "bg-muted text-foreground"
                : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "exam-locations" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-lg font-medium">Exam Locations</h2>
            <Button onClick={handleAddExamLocation} size="sm">
              <PlusIcon />
              Add Location
            </Button>
          </div>

          <div className="rounded-2xl border border-border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Address</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {examLocations.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={3}
                      className="h-24 text-center text-muted-foreground"
                    >
                      No exam locations added yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  examLocations.map((location) => (
                    <TableRow key={location.id}>
                      <TableCell>{location.name}</TableCell>
                      <TableCell>{location.address}</TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger>
                            <Button variant="ghost" size="icon-sm">
                              <MoreVerticalIcon />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleEditExamLocation(location)}>
                              <PencilIcon />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleDeleteExamLocation(location)}>
                              <TrashIcon />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Exam Location</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                value={newLocationName}
                onChange={(e) => setNewLocationName(e.target.value)}
                placeholder="Enter location name"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="address">Address</Label>
              <Input
                id="address"
                value={newLocationAddress}
                onChange={(e) => setNewLocationAddress(e.target.value)}
                placeholder="Enter address"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={handleCancelAddExamLocation}>
              Cancel
            </Button>
            <Button onClick={handleSaveExamLocation}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Exam Location</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="edit-name">Name</Label>
              <Input
                id="edit-name"
                value={newLocationName}
                onChange={(e) => setNewLocationName(e.target.value)}
                placeholder="Enter location name"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-address">Address</Label>
              <Input
                id="edit-address"
                value={newLocationAddress}
                onChange={(e) => setNewLocationAddress(e.target.value)}
                placeholder="Enter address"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={handleCancelEditExamLocation}>
              Cancel
            </Button>
            <Button onClick={handleSaveEditExamLocation}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
