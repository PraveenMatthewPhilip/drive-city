export type Locale = "de" | "en"

export type TranslationKeys = {
  // Navigation
  "nav.calendar": string
  "nav.students": string

  // User menu
  "menu.myProfile": string
  "menu.settings": string
  "menu.accounts": string
  "menu.signOut": string

  // Auth
  "auth.loginId": string
  "auth.password": string
  "auth.signIn": string
  "auth.invalidCredentials": string

  // Common actions
  "common.save": string
  "common.cancel": string
  "common.delete": string
  "common.edit": string
  "common.add": string
  "common.back": string
  "common.close": string
  "common.search": string
  "common.all": string
  "common.noResults": string
  "common.loading": string
  "common.confirm": string
  "common.yes": string
  "common.no": string
  "common.or": string
  "common.none": string

  // Class types
  "classType.nachfahrt": string
  "classType.autobahnfahrt": string
  "classType.uberlandfahrt": string
  "classType.fahruebungsstunde": string
  "classType.manual": string
  "classType.pruefung": string
  "classType.theory": string
  "classType.custom": string

  // Vehicle types
  "vehicleType.manual": string
  "vehicleType.automatic": string

  // Status
  "status.active": string
  "status.inactive": string
  "status.passed": string
  "status.scheduled": string
  "status.completed": string
  "status.cancelled": string

  // Registration types
  "registrationType.new": string
  "registrationType.conversion": string

  // Calendar
  "calendar.title": string
  "calendar.today": string
  "calendar.day": string
  "calendar.week": string
  "calendar.month": string
  "calendar.newBooking": string
  "calendar.noBookings": string
  "calendar.filters": string
  "calendar.instructor": string
  "calendar.student": string
  "calendar.vehicle": string
  "calendar.allInstructors": string
  "calendar.allStudents": string
  "calendar.allVehicles": string
  "calendar.hours": string
  "calendar.clearAll": string
  "calendar.newClass": string
  "calendar.duplicateClass": string

  // Booking dialog
  "booking.newClass": string
  "booking.editClass": string
  "booking.viewClass": string
  "booking.classType": string
  "booking.vehicleType": string
  "booking.vehicle": string
  "booking.date": string
  "booking.startTime": string
  "booking.endTime": string
  "booking.instructor": string
  "booking.student": string
  "booking.notes": string
  "booking.examNotes": string
  "booking.examLocation": string
  "booking.color": string
  "booking.paid": string
  "booking.status": string
  "booking.duplicate": string
  "booking.deleteConfirm": string
  "booking.licenseProgress": string
  "booking.selectStudent": string
  "booking.selectInstructor": string
  "booking.selectVehicle": string
  "booking.selectExamLocation": string
  "booking.vehicleRequired": string
  "booking.noVehicle": string
  "booking.noExamLocation": string
  "booking.adminNotes": string
  "booking.unknownStudent": string
  "booking.unknownInstructor": string
  "booking.className": string
  "booking.enterClassName": string
  "booking.scheduleConflict": string
  "booking.instructorConflict": string
  "booking.studentConflict": string
  "booking.vehicleConflict": string
  "booking.instructorVacationConflict": string
  "booking.findingAvailability": string
  "booking.nextAvailableTime": string
  "booking.useSuggestion": string
  "booking.noAvailability": string
  "booking.classDuration": string
  "booking.minutes": string
  "booking.togglePaid": string
  "booking.notesAndColor": string
  "booking.selectColor": string
  "booking.saveError": string

  // Booking type tabs
  "bookingType.class": string
  "bookingType.theory": string
  "bookingType.other": string
  "bookingType.vacation": string

  // Vacation
  "vacation.title": string
  "vacation.newVacation": string
  "vacation.editVacation": string
  "vacation.startDate": string
  "vacation.endDate": string
  "vacation.startTime": string
  "vacation.endTime": string
  "vacation.notes": string
  "vacation.instructor": string
  "vacation.allDay": string
  "vacation.deleteConfirm": string
  "vacation.details": string
  "vacation.selectDates": string

  // Students
  "students.title": string
  "students.addStudent": string
  "students.editStudent": string
  "students.firstName": string
  "students.lastName": string
  "students.status": string
  "students.registeredDate": string
  "students.registrationType": string
  "students.licenseType": string
  "students.defaultInstructor": string
  "students.allInstructors": string
  "students.classes": string
  "students.noClasses": string
  "students.searchPlaceholder": string
  "students.deleteConfirm": string
  "students.noStudentsFound": string
  "students.hoursAndRequirements": string
  "students.hoursProgress": string
  "students.completed": string
  "students.planned": string
  "students.required": string
  "students.remaining": string
  "students.bookedClasses": string
  "students.number": string
  "students.date": string
  "students.time": string
  "students.instructor": string
  "students.classType": string
  "students.vehicle": string
  "students.payment": string
  "students.printBookedClasses": string
  "students.noClassesBooked": string
  "students.noClassesMatchFilter": string

  // Instructors
  "instructors.title": string
  "instructors.addInstructor": string
  "instructors.editInstructor": string
  "instructors.firstName": string
  "instructors.lastName": string
  "instructors.status": string
  "instructors.color": string
  "instructors.loginId": string
  "instructors.password": string

  // Accounts
  "accounts.title": string
  "accounts.instructors": string
  "accounts.admins": string
  "accounts.addAccount": string
  "accounts.editAdmin": string
  "accounts.firstName": string
  "accounts.lastName": string
  "accounts.loginId": string
  "accounts.password": string
  "accounts.status": string

  // Settings
  "settings.title": string
  "settings.examLocations": string
  "settings.licenseTypes": string
  "settings.vehicles": string
  "settings.addLocation": string
  "settings.editLocation": string
  "settings.locationName": string
  "settings.locationAddress": string
  "settings.addLicenseType": string
  "settings.editLicenseType": string
  "settings.licenseTypeLabel": string
  "settings.licenseTypeRequirements": string
  "settings.licenseTypeNew": string
  "settings.licenseTypeConversion": string
  "settings.licenseTypeClassType": string
  "settings.licenseTypeMinimumHours": string
  "settings.licenseTypeDescription": string
  "settings.addRequirement": string
  "settings.removeRequirement": string
  "settings.addVehicle": string
  "settings.editVehicle": string
  "settings.vehicleName": string
  "settings.vehicleLicensePlate": string
  "settings.noLocations": string
  "settings.noLicenseTypes": string
  "settings.noVehicles": string

  // Profile
  "profile.title": string
  "profile.photo": string
  "profile.changePhoto": string
  "profile.removePhoto": string
  "profile.upload": string
  "profile.accountType": string
  "profile.password": string
  "profile.changePassword": string
  "profile.newPassword": string
  "profile.confirmPassword": string
  "profile.updatePassword": string

  // Language
  "language.label": string
  "language.de": string
  "language.en": string
}

export type Translations = Record<Locale, TranslationKeys>
