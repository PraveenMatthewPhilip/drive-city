import { useState } from "react"
import { useTranslation } from "@/lib/i18n"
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { LessonClassType, VehicleType } from "@/types/classes"
import type { ClassRequirement, LicenseTypeOption, RegistrationType } from "@/types/people"
import { useFormat } from "@/lib/hooks/use-format"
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

type SettingsTab = "exam-locations" | "license-types" | "vehicles"

const settingsTabIds: SettingsTab[] = ["exam-locations", "license-types", "vehicles"]

type ExamLocation = {
  id: string
  name: string
  address: string
}

type Vehicle = {
  id: string
  name: string
  licensePlate: string
  vehicleType: VehicleType
}

type LicenseRequirementsForm = Partial<Record<RegistrationType, ClassRequirement[]>>

const CLASS_TYPE_OPTIONS: LessonClassType[] = [
  "fahruebungsstunde",
  "nachfahrt",
  "autobahnfahrt",
  "uberlandfahrt",
  "manual",
  "pruefung",
  "theory",
  "custom",
]

function LicenseRequirementsEditor({
  requirements,
  onChange,
}: {
  requirements: LicenseRequirementsForm
  onChange: (requirements: LicenseRequirementsForm) => void
}) {
  const { t } = useTranslation()
  const { formatLessonClassType } = useFormat()

  const updateRequirements = (
    registrationType: RegistrationType,
    updater: (reqs: ClassRequirement[]) => ClassRequirement[]
  ) => {
    const current = requirements[registrationType] ?? []
    onChange({ ...requirements, [registrationType]: updater(current) })
  }

  return (
    <div className="grid gap-4">
      <Label>{t("settings.licenseTypeRequirements")}</Label>
      {(["new", "conversion"] as RegistrationType[]).map((registrationType) => (
        <div key={registrationType} className="grid gap-2 rounded-lg border border-border p-3">
          <p className="text-sm font-medium">
            {registrationType === "new"
              ? t("settings.licenseTypeNew")
              : t("settings.licenseTypeConversion")}
          </p>
          <div className="grid gap-2">
            {(requirements[registrationType] ?? []).map((req, index) => (
              <div key={index} className="grid grid-cols-[1fr,auto,1fr,auto] items-center gap-2">
                <Select
                  value={req.classType}
                  onValueChange={(value) =>
                    updateRequirements(registrationType, (reqs) =>
                      reqs.map((r, i) =>
                        i === index ? { ...r, classType: value || "" } : r
                      )
                    )
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder={t("settings.licenseTypeClassType")}>
                      {req.classType
                        ? formatLessonClassType(req.classType as LessonClassType)
                        : ""}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {CLASS_TYPE_OPTIONS.map((classType) => (
                      <SelectItem key={classType} value={classType}>
                        {formatLessonClassType(classType)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  type="number"
                  min={0}
                  step={0.5}
                  value={req.minimumHours}
                  onChange={(e) =>
                    updateRequirements(registrationType, (reqs) =>
                      reqs.map((r, i) =>
                        i === index
                          ? { ...r, minimumHours: Number(e.target.value) }
                          : r
                      )
                    )
                  }
                  className="w-24"
                  placeholder={t("settings.licenseTypeMinimumHours")}
                />
                <Input
                  value={req.description}
                  onChange={(e) =>
                    updateRequirements(registrationType, (reqs) =>
                      reqs.map((r, i) =>
                        i === index ? { ...r, description: e.target.value } : r
                      )
                    )
                  }
                  placeholder={t("settings.licenseTypeDescription")}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={() =>
                    updateRequirements(registrationType, (reqs) =>
                      reqs.filter((_, i) => i !== index)
                    )
                  }
                >
                  <TrashIcon className="size-4" />
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                updateRequirements(registrationType, (reqs) => [
                  ...reqs,
                  { classType: "uberlandfahrt", minimumHours: 0, description: "" },
                ])
              }
            >
              <PlusIcon className="size-4" />
              {t("settings.addRequirement")}
            </Button>
          </div>
        </div>
      ))}
    </div>
  )
}

type SettingsViewProps = {
  onBack: () => void
  examLocations: { id: string; name: string; address: string }[]
  onExamLocationsChange: (locations: { id: string; name: string; address: string }[]) => void
  licenseTypes: LicenseTypeOption[]
  onLicenseTypesChange: (licenseTypes: LicenseTypeOption[]) => void
  vehicles: { id: string; name: string; licensePlate: string; vehicleType: VehicleType }[]
  onVehiclesChange: (
    vehicles: { id: string; name: string; licensePlate: string; vehicleType: VehicleType }[]
  ) => void
}

export function SettingsView({
  onBack,
  examLocations,
  onExamLocationsChange,
  licenseTypes,
  onLicenseTypesChange,
  vehicles,
  onVehiclesChange,
}: SettingsViewProps) {
  const { t } = useTranslation()
  const [activeTab, setActiveTab] = useState<SettingsTab>("exam-locations")
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [editingLocation, setEditingLocation] = useState<ExamLocation | null>(null)
  const [editingLicenseType, setEditingLicenseType] = useState<LicenseTypeOption | null>(null)
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null)
  const [newLocationName, setNewLocationName] = useState("")
  const [newLocationAddress, setNewLocationAddress] = useState("")
  const [newLicenseTypeLabel, setNewLicenseTypeLabel] = useState("")
  const [newLicenseTypeRequirements, setNewLicenseTypeRequirements] =
    useState<LicenseRequirementsForm>({ new: [], conversion: [] })
  const [newVehicleName, setNewVehicleName] = useState("")
  const [newVehicleLicensePlate, setNewVehicleLicensePlate] = useState("")
  const [newVehicleType, setNewVehicleType] = useState<VehicleType>("automatic")

  const resetLocationForm = () => {
    setNewLocationName("")
    setNewLocationAddress("")
  }

  const resetLicenseTypeForm = () => {
    setNewLicenseTypeLabel("")
    setNewLicenseTypeRequirements({ new: [], conversion: [] })
  }

  const resetVehicleForm = () => {
    setNewVehicleName("")
    setNewVehicleLicensePlate("")
    setNewVehicleType("automatic")
  }

  const licenseTypeIdFromLabel = (label: string) =>
    label
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")

  const handleAddExamLocation = () => {
    resetLocationForm()
    setEditingLocation(null)
    setShowAddDialog(true)
  }

  const handleAddLicenseType = () => {
    resetLicenseTypeForm()
    setEditingLicenseType(null)
    setShowAddDialog(true)
  }

  const handleAddVehicle = () => {
    resetVehicleForm()
    setEditingVehicle(null)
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
      resetLocationForm()
      setShowAddDialog(false)
    }
  }

  const handleSaveLicenseType = () => {
    const label = newLicenseTypeLabel.trim()

    if (label) {
      const baseId = licenseTypeIdFromLabel(label) || crypto.randomUUID()
      let id = baseId
      let suffix = 2

      while (licenseTypes.some((licenseType) => licenseType.id === id)) {
        id = `${baseId}-${suffix}`
        suffix += 1
      }

      onLicenseTypesChange([
        ...licenseTypes,
        { id, label, requirements: newLicenseTypeRequirements },
      ])
      resetLicenseTypeForm()
      setShowAddDialog(false)
    }
  }

  const handleSaveVehicle = () => {
    if (newVehicleName && newVehicleLicensePlate) {
      const newVehicle: Vehicle = {
        id: crypto.randomUUID(),
        name: newVehicleName,
        licensePlate: newVehicleLicensePlate,
        vehicleType: newVehicleType,
      }
      onVehiclesChange([...vehicles, newVehicle])
      resetVehicleForm()
      setShowAddDialog(false)
    }
  }

  const handleCancelAddExamLocation = () => {
    resetLocationForm()
    setShowAddDialog(false)
  }

  const handleCancelAddLicenseType = () => {
    resetLicenseTypeForm()
    setShowAddDialog(false)
  }

  const handleCancelAddVehicle = () => {
    resetVehicleForm()
    setShowAddDialog(false)
  }

  const handleEditExamLocation = (location: ExamLocation) => {
    setEditingLocation(location)
    setEditingLicenseType(null)
    setNewLocationName(location.name)
    setNewLocationAddress(location.address)
    setShowEditDialog(true)
  }

  const handleEditLicenseType = (licenseType: LicenseTypeOption) => {
    setEditingLicenseType(licenseType)
    setEditingLocation(null)
    setEditingVehicle(null)
    setNewLicenseTypeLabel(licenseType.label)
    setNewLicenseTypeRequirements({
      new: licenseType.requirements?.new ?? [],
      conversion: licenseType.requirements?.conversion ?? [],
    })
    setShowEditDialog(true)
  }

  const handleEditVehicle = (vehicle: Vehicle) => {
    setEditingVehicle(vehicle)
    setEditingLocation(null)
    setEditingLicenseType(null)
    setNewVehicleName(vehicle.name)
    setNewVehicleLicensePlate(vehicle.licensePlate)
    setNewVehicleType(vehicle.vehicleType)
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
      resetLocationForm()
      setShowEditDialog(false)
    }
  }

  const handleSaveEditLicenseType = () => {
    const label = newLicenseTypeLabel.trim()

    if (editingLicenseType && label) {
      onLicenseTypesChange(
        licenseTypes.map((licenseType) =>
          licenseType.id === editingLicenseType.id
            ? { ...licenseType, label, requirements: newLicenseTypeRequirements }
            : licenseType
        )
      )
      setEditingLicenseType(null)
      resetLicenseTypeForm()
      setShowEditDialog(false)
    }
  }

  const handleSaveEditVehicle = () => {
    if (editingVehicle && newVehicleName && newVehicleLicensePlate) {
      onVehiclesChange(
        vehicles.map((vehicle) =>
          vehicle.id === editingVehicle.id
            ? {
                ...vehicle,
                name: newVehicleName,
                licensePlate: newVehicleLicensePlate,
                vehicleType: newVehicleType,
              }
            : vehicle
        )
      )
      setEditingVehicle(null)
      resetVehicleForm()
      setShowEditDialog(false)
    }
  }

  const handleCancelEditExamLocation = () => {
    setEditingLocation(null)
    resetLocationForm()
    setShowEditDialog(false)
  }

  const handleCancelEditLicenseType = () => {
    setEditingLicenseType(null)
    resetLicenseTypeForm()
    setShowEditDialog(false)
  }

  const handleCancelEditVehicle = () => {
    setEditingVehicle(null)
    resetVehicleForm()
    setShowEditDialog(false)
  }

  const handleDeleteExamLocation = (location: ExamLocation) => {
    onExamLocationsChange(examLocations.filter((loc) => loc.id !== location.id))
  }

  const handleDeleteLicenseType = (licenseType: LicenseTypeOption) => {
    onLicenseTypesChange(licenseTypes.filter((item) => item.id !== licenseType.id))
  }

  const handleDeleteVehicle = (vehicle: Vehicle) => {
    onVehiclesChange(vehicles.filter((item) => item.id !== vehicle.id))
  }

  const isExamLocationDialog = activeTab === "exam-locations"
  const isVehicleDialog = activeTab === "vehicles"

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon-sm" onClick={onBack}>
          ←
        </Button>
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          {t("settings.title")}
        </h1>
      </div>

      <div className="flex items-center gap-1 rounded-2xl border border-border p-1 w-fit">
        {settingsTabIds.map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id)}
            className={`rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === id
                ? "bg-muted text-foreground"
                : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
            }`}
          >
            {id === "exam-locations" ? t("settings.examLocations") : id === "license-types" ? t("settings.licenseTypes") : t("settings.vehicles")}
          </button>
        ))}
      </div>

      {activeTab === "exam-locations" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-lg font-medium">{t("settings.examLocations")}</h2>
            <Button onClick={handleAddExamLocation} size="sm">
              <PlusIcon />
              {t("settings.addLocation")}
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
                      {t("settings.noLocations")}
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
                              {t("common.edit")}
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleDeleteExamLocation(location)}>
                              <TrashIcon />
                              {t("common.delete")}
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

      {activeTab === "license-types" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-lg font-medium">{t("settings.licenseTypes")}</h2>
            <Button onClick={handleAddLicenseType} size="sm">
              <PlusIcon />
              {t("settings.addLicenseType")}
            </Button>
          </div>

          <div className="rounded-2xl border border-border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {licenseTypes.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={2}
                      className="h-24 text-center text-muted-foreground"
                    >
                      {t("settings.noLicenseTypes")}
                    </TableCell>
                  </TableRow>
                ) : (
                  licenseTypes.map((licenseType) => (
                    <TableRow key={licenseType.id}>
                      <TableCell>{licenseType.label}</TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger>
                            <Button variant="ghost" size="icon-sm">
                              <MoreVerticalIcon />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleEditLicenseType(licenseType)}>
                              <PencilIcon />
                              {t("common.edit")}
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleDeleteLicenseType(licenseType)}>
                              <TrashIcon />
                              {t("common.delete")}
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

      {activeTab === "vehicles" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-lg font-medium">{t("settings.vehicles")}</h2>
            <Button onClick={handleAddVehicle} size="sm">
              <PlusIcon />
              {t("settings.addVehicle")}
            </Button>
          </div>

          <div className="rounded-2xl border border-border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>License Plate</TableHead>
                  <TableHead>{t("booking.vehicleType")}</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {vehicles.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="h-24 text-center text-muted-foreground"
                    >
                      {t("settings.noVehicles")}
                    </TableCell>
                  </TableRow>
                ) : (
                  vehicles.map((vehicle) => (
                    <TableRow key={vehicle.id}>
                      <TableCell>{vehicle.name}</TableCell>
                      <TableCell>{vehicle.licensePlate}</TableCell>
                      <TableCell>{t(`vehicleType.${vehicle.vehicleType}`)}</TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger>
                            <Button variant="ghost" size="icon-sm">
                              <MoreVerticalIcon />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleEditVehicle(vehicle)}>
                              <PencilIcon />
                              {t("common.edit")}
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleDeleteVehicle(vehicle)}>
                              <TrashIcon />
                              {t("common.delete")}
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
        <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {isExamLocationDialog ? t("settings.addLocation") : isVehicleDialog ? t("settings.addVehicle") : t("settings.addLicenseType")}
            </DialogTitle>
          </DialogHeader>
          {isExamLocationDialog ? (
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
          ) : isVehicleDialog ? (
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="vehicle-name">Name</Label>
                <Input
                  id="vehicle-name"
                  value={newVehicleName}
                  onChange={(e) => setNewVehicleName(e.target.value)}
                  placeholder="Enter vehicle name"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="license-plate">License Plate</Label>
                <Input
                  id="license-plate"
                  value={newVehicleLicensePlate}
                  onChange={(e) => setNewVehicleLicensePlate(e.target.value)}
                  placeholder="Enter license plate"
                />
              </div>
              <div className="grid gap-2">
                <Label>{t("booking.vehicleType")}</Label>
                <Select
                  value={newVehicleType}
                  onValueChange={(value) => setNewVehicleType(value as VehicleType)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue>{t(`vehicleType.${newVehicleType}`)}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="automatic">{t("vehicleType.automatic")}</SelectItem>
                    <SelectItem value="manual">{t("vehicleType.manual")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          ) : (
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="license-type-name">Name</Label>
                <Input
                  id="license-type-name"
                  value={newLicenseTypeLabel}
                  onChange={(e) => setNewLicenseTypeLabel(e.target.value)}
                  placeholder="Enter license type"
                />
              </div>
              <LicenseRequirementsEditor
                requirements={newLicenseTypeRequirements}
                onChange={setNewLicenseTypeRequirements}
              />
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={isExamLocationDialog ? handleCancelAddExamLocation : isVehicleDialog ? handleCancelAddVehicle : handleCancelAddLicenseType}
            >
              {t("common.cancel")}
            </Button>
            <Button onClick={isExamLocationDialog ? handleSaveExamLocation : isVehicleDialog ? handleSaveVehicle : handleSaveLicenseType}>
              {t("common.save")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingLocation ? t("settings.editLocation") : editingVehicle ? t("settings.editVehicle") : t("settings.editLicenseType")}
            </DialogTitle>
          </DialogHeader>
          {editingLocation ? (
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
          ) : editingVehicle ? (
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="edit-vehicle-name">Name</Label>
                <Input
                  id="edit-vehicle-name"
                  value={newVehicleName}
                  onChange={(e) => setNewVehicleName(e.target.value)}
                  placeholder="Enter vehicle name"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-license-plate">License Plate</Label>
                <Input
                  id="edit-license-plate"
                  value={newVehicleLicensePlate}
                  onChange={(e) => setNewVehicleLicensePlate(e.target.value)}
                  placeholder="Enter license plate"
                />
              </div>
              <div className="grid gap-2">
                <Label>{t("booking.vehicleType")}</Label>
                <Select
                  value={newVehicleType}
                  onValueChange={(value) => setNewVehicleType(value as VehicleType)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue>{t(`vehicleType.${newVehicleType}`)}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="automatic">{t("vehicleType.automatic")}</SelectItem>
                    <SelectItem value="manual">{t("vehicleType.manual")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          ) : (
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="edit-license-type-name">Name</Label>
                <Input
                  id="edit-license-type-name"
                  value={newLicenseTypeLabel}
                  onChange={(e) => setNewLicenseTypeLabel(e.target.value)}
                  placeholder="Enter license type"
                />
              </div>
              <LicenseRequirementsEditor
                requirements={newLicenseTypeRequirements}
                onChange={setNewLicenseTypeRequirements}
              />
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={editingLocation ? handleCancelEditExamLocation : editingVehicle ? handleCancelEditVehicle : handleCancelEditLicenseType}
            >
              {t("common.cancel")}
            </Button>
            <Button onClick={editingLocation ? handleSaveEditExamLocation : editingVehicle ? handleSaveEditVehicle : handleSaveEditLicenseType}>
              {t("common.save")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
