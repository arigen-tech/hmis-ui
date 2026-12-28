export const API_HOST = 'https://api.arigenhmis.com';
// export const API_HOST = 'http://103.133.215.182:8081/hims';
// export const API_HOST = 'https://103.133.215.182:9090/hims';
// export const API_HOST = "http://localhost:8080";
// export const ABDM_API = "http://localhost:8089";
// export const API_HOST = 'http://192.168.31.118:8080';
//export const API_HOST = 'http://192.168.1.29:8080';
// export const ABDM_API = "http://localhost:8089";
//  export const API_HOST = 'http://192.168.31.118:8080';
//export const API_HOST = 'http://192.168.1.29:8080';

export const DEFAULT_RSA_PUBLIC_KEY =
  "MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA8enYucaEeOKwsm2kUHfXeuS1uKgyLLTYeJRjYUXxxkYvBV3E7N/AhSUOOox5qLzH8iL+n/kBFVim3sNyIp0F6/UPj6Q9WkkqIJbxHSPbwwdDEV5rW6J4aEApGA0yQQ1W/J8nCg267Afk6MyfSt/XWAy67U/DGQ9aQEWB66B6KapbtqrTzsiXX4ogutU/+jcX3Eh+ivNAbE/p4Q+sGhJ2TiHm1uhDPd0Ui1EtoQMcqTG8Iu/Riogam/foXhqRIwNHZJ4XrWbLfISU2km/mvhOTCVxJYEoA7m2G9lIuUWmdlCjDykiR9ZrBTSJ2yep8Zv5N9Br+bc77HwzCb3VcxMYjwIDAQAB";

//common Apis Endponints
export const MASTERS = `/master`;

export const MAS_APPLICATION = `${MASTERS}/mas-applications`;
export const MAS_BLOODGROUP = `${MASTERS}/blood-group`;
export const MAS_COUNTRY = `${MASTERS}/country`;
export const MAS_STATE = `${MASTERS}/state`;
export const MAS_DISTRICT = `${MASTERS}/district`;
export const MAS_DEPARTMENT = `${MASTERS}/department`;
export const MAS_DEPARTMENT_TYPE = `${MASTERS}/department-type`;
export const MAS_GENDER = `${MASTERS}/gender`;
export const MAS_MARITAL_STATUS = `${MASTERS}/marital-status`;
export const MAS_ROLES = `${MASTERS}/roles`;
export const MAS_RELIGION = `${MASTERS}/religion`;
export const MAS_RELATION = `${MASTERS}/relation`;
export const MAS_DG_SAMPLE = `${MASTERS}/dg-mas-sample`;
export const MAS_DG_UOM = `${MASTERS}/dgUom`;
export const MAS_FREQUENCY = `${MASTERS}/masFrequency`;
export const MAS_IDENTIFICATION_TYPE = `${MASTERS}/identification-types`;
export const MAS_ITEM_TYPE = `${MASTERS}/masItemType`;
export const MAS_MAIN_CHARGE_CODE = `${MASTERS}/main-charge-code`;
export const MAS_TEMPLATE = `${MASTERS}/mas-templates`;
export const MAS_OPD_SESSION = `${MASTERS}/opd-session`;
export const MAS_STORE_UNIT = `${MASTERS}/store-unit`;
export const MAS_STORE_GROUP = `${MASTERS}/masStoreGroup`;
export const MAS_SUB_CHARGE_CODE = `${MASTERS}/sub-charge-code`;
export const MAS_USER_TYPE = `${MASTERS}/userType`;
export const MAS_USER_DEPARTMENT = `${MASTERS}/user-departments`;
export const MAS_HOSPITAL = `${MASTERS}/hospital`;
export const MAS_EMPLOYMENT_TYPE = `${MASTERS}/employmentType`;
export const MAIN_CHARGE_CODE = "/main-charge-code";
export const ALL_MAIN_CHARGE_CODE = "/main-charge-code/getAllChargeCode";
export const MAS_SERVICE_CATEGORY = `${MASTERS}/masServiceCategory`;
export const MAS_OPD_SERVICE = `${MASTERS}/masServiceOpd`;
export const MAS_ITEM_CLASS = `${MASTERS}/masItemClass`;
export const MAS_ITEM_SECTION = `${MASTERS}/storeSection`;
export const MAS_ITEM_SECTION_BY_TYPE = `${MASTERS}/getSectionByItemType`;
export const MAS_ITEM_CATEGORY = `${MASTERS}/masItemCategory`;
export const MAS_DRUG_MAS = `${MASTERS}/masStoreItem`;
export const MAS_STORE_ITEM_WITHOUT_STOCK = `${MASTERS}/masStoreItemWithotStock`;
export const MAS_NON_DRUG_ITEM = `${MASTERS}/nonDrugItem`;
export const MAS_NON_DRUG_ITEM_GET_ALL = `${MAS_NON_DRUG_ITEM}/getAll`;
export const GET_MEDICAL_CONSUMABLE_ITEMS = `${MASTERS}/getMedicalConsumableItem`;
export const GET_NON_MEDICAL_CONSUMABLE_ITEMS = `${MASTERS}/getNonMedicalConsumableItem`;
export const MAS_NON_DRUG_ITEM_GET_BY_ID = `${MAS_NON_DRUG_ITEM}/getById`;
export const MAS_NON_DRUG_ITEM_UPDATE = `${MAS_NON_DRUG_ITEM}/update`;
export const MAS_HSN = `${MASTERS}/masHSN`;
export const DG_MAS_COLLECTION = `${MASTERS}/DgMasCollection`;
export const DG_MAS_INVESTIGATION_CATEGORY = `${MASTERS}/masInvestigationCategory`;
export const DG_MAS_INVESTIGATION_METHODOLOGY = `${MASTERS}/masInvestigationMethodology`;
export const MAS_DESIGNATION = `${MASTERS}/masDesignation`;
export const MAS_SPECIALITY_CENTER = `${MASTERS}/masSpecialty`;
export const MAS_EMPLOYEE_TYPE = `${MASTERS}/employeeType`;
export const CHECK_AVAILABILITY_TOKEN = `/doctor/checkAllAvailableTokens`;
export const GET_ALL_REASONS = `${MASTERS}/cancel-payment-reason`;

// IPD Vitals / Intake / Output masters
export const GET_ALL_ACT_MAS_INTAKE_TYPE = `${MASTERS}/masIntakeType/getAll/1`;
export const GET_ALL_ACT_MAS_INTAKE_ITEM = `${MASTERS}/masIntakeItem/getAll/1`;
export const GET_ALL_ACT_MAS_OUTPUT_TYPE = `${MASTERS}/masOutputType/getAll/1`;
export const MAS_LANGUAGES = `${MASTERS}/masLanguage`;
export const MAS_DRUGSCHEDULE = `${MASTERS}/masDrugSchedule`;
export const MAS_ITEMFACILTY = `${MASTERS}/masItemFacility`;
export const MAS_VISIT_TYPE_GET_ALL = `${MASTERS}/masVisitType/getAll/1`;

export const DG_UOM = `${MASTERS}/dgUom`;
export const MAS_BRAND = `${MASTERS}/masBrand`;
export const MAS_MANUFACTURE = `${MASTERS}/masManufacturer`;
export const OPEN_BALANCE = "/openingBalanceEntry";
export const ALL_REPORTS = `${API_HOST}/report`;
export const OPD_PATIENT = "/patient";

export const FILTER_WARD_DEPT = `WARD`;
export const FILTER_OPD_DEPT = `OPD`;
export const FILTER_LAB_DEPT = `LAB`;
export const FILTER_RADIO_DEPT = `RAD`;
export const ALL_LAB_HISTORY_REPORT = `${ALL_REPORTS}/lab-histrory`;
export const OPD_INVOICE_API = `${ALL_REPORTS}/opdInvoice`;
export const LAB_INVOICE_API = `${ALL_REPORTS}/labInvoice`;
export const RADIOLOGY_INVOICE_API = `${ALL_REPORTS}/radiologyInvoice`;
export const DASHBOARD_STATS_API = `/dashboard`;
export const DASHBOARD_BILLING_FINANCE_API = `/dashboard/billing-finance`;
export const DASHBOARD_INPATIENT_SUMMARY_API = `/dashboard/inpatient-summary`;

export const DEPARTMENT = `/department`;

export const MAS_OPERATION_THEATRE = `${MASTERS}/operationTheatre`;
export const MAS_OT_TYPE = `${MASTERS}/masOtType`;
export const MAS_OT_DAY_ALLOCATION = `${MASTERS}/otDayAllocation`;
export const MAS_ANAESTHESIA_TYPE = `${MASTERS}/masAnaesthesiaType`;
export const MAS_ANAESTHESIA_INSTRUCTION = `${MASTERS}/masAnaesthesiaInstruction`;
export const MAS_ASA_GRADE = `${MASTERS}/masAsaGrade`;
export const MAS_OT_SCHEDULE_CHANGE_REASON = `${MASTERS}/masOtScheduleChangeReason`;
export const MAS_OT_TEAM_ROLE = `${MASTERS}/otTeamRole`;
export const MAS_OT_TEAM_ROLE_GET_ALL = `${MAS_OT_TEAM_ROLE}/getAll/1`;
export const MAS_OT_BOOKING_STATUS = `${MASTERS}/otBookingStatus`;
export const MAS_OT_BOOKING_STATUS_GET_ALL = `${MAS_OT_BOOKING_STATUS}/getAll/1`;

export const ALL_DEPARTMENT = `${MASTERS}/department/getAll`;
export const DOCTOR = `/users`;
export const GET_USERS_BY_USER_TYPE = `/users/byUserTypeOrDesignation`;
export const SESSION = `/opd-session`;
export const APPOINTMENT = `/admin`;
export const LOGIN = `/authController/login`;
export const REFRESH_TOKEN = `/authController/refreshToken`;
export const SWITCH_USER_CONTEXT = `/authController/switchContext`;
export const ALL_GENDER = `${MASTERS}/gender/getAll`;
export const ALL_RELATION = `${MASTERS}/relation/getAll`;
export const DISTRICT_BY_STATE = `${MASTERS}/district/getByState/`;
export const ALL_COUNTRY = `${MASTERS}/country/getAll`;
export const STATE_BY_COUNTRY = `${MASTERS}/state/getByCountryId/`;
export const DOCTOR_BY_SPECIALITY = `/users/doctorBySpeciality/`;
export const ALL_BLOODGROUPS = `/blood-group/getAllBloodGroups`;
export const ALL_DEPARTMENT_TYPE = `/department-type/getAllDepartmentTypes`;
export const ALL_STATE = `${MASTERS}/state/getAll`;
export const ALL_DISTRICT = `${MASTERS}/district/getAll`;
export const ALL_ROLE = `/roles/getAllRoles`;
export const ALL_HOSPITAL = `/hospital/getAllHospitals`;
export const GET_BILLING_CONFIG = `/billing/billingConfig`;
export const ALL_MARITAL_STATUS = `/marital-status/getAllMaritalStatuses`;
export const ALL_RELIGION = `/religion/getAllReligions`;
export const ALL_USER_DEPARTMENT = `/user-departments/getAllUserDepartments`;
export const ALL_USER_APPLICATION = `/configuration/getApplications`;
export const ALL_TEMPLATES = `/mas-templates/getAllTemplates`;
export const ALL_APPLICATIONS = `/mas-applications/getAllApplications`;
export const ALL_IDENTIFICATION_TYPE = `/identification-types/getAllIdentificationTypes`;
export const COUNTRYAPI = `/country`;
export const STATEAPI = `/state`;
export const DISTRICTAPI = `/district`;
export const GENDERAPI = `/gender`;
export const EMPLOYEE = `/employees`;
export const BLOOD_GROUPS = `/blood-group`;
export const DEPARTMENT_TYPE = `/department-type`;
export const ROLE = `/roles`;
export const HOSPITAL = `${MASTERS}/hospital/getById`;
export const MARITAL_STATUS = `/marital-status`;
export const RELATION = `/relation`;
export const RELIGION = `/religion`;
export const USER_DEPARTMENT = `/user-departments`;
export const USER_APPLICATION = `/configuration`;
export const CREATE_USER_APPLICATION = `/configuration/createApplication`;
export const UPDATE_USER_APPLICATION = `/configuration/updateApplication`;
export const UPDATE_STATUS_USER_APPLICATION = `/configuration/changeApplicationStatus`;
export const GET_URL_BY_ROLES = `/configuration/getUrlsByRoles`;
export const CREATE_APPOINTMENT_SETUP = `/admin/createOrUpdateAppointmentSetup`;
export const GET_APPOINTMENT_SETUP = `/admin/getAppointmentSetup`;

export const TEMPLATES = `/mas-templates`;
export const APPLICATION = `/mas-applications`;
export const ASSIGN_TEMPLATES = `/configuration`;
export const GET_APPS_BY_TEMPLATE_ID = `/configuration/getTemplateApplicationsByTemplate`;

export const ROLE_TEMPLATE = `/role-template`;
export const IDENTITY_TYPE = `/identification-types`;
export const DOCTOR_ROSTER = `/admin`;
export const GET_DOCTOR_SESSION = `/admin/getDoctorRoster?`;

export const GET_AVAILABILITY_TOKENS = `/doctor/checkAllAvailableTokens`;
export const GET_APPOINTMENT_HISTORY = `/mobileController/getAppointmentHistoryList`;
export const POLICY_API = `${MASTERS}/billingPolicy`;

export const GET_SESSION = `${MASTERS}/opd-session/getAll/`;
export const ALL_FREQUENCY = `/MasFrequencyController/getByAll`;
export const FREQUENCY = `/MasFrequencyController`;
export const EMPLOYMENT_TYPE = `/employmentType`;
export const EMPLOYEE_TYPE = `/userType`;
export const OPD_SESSION = `/opd-session`;
export const STORE_UNIT_API = `/store-unit`;
export const ALL_STORE_UNITS = `/store-unit/getAllUnits`;
export const ITEM_TYPE = `/MasItemType`;
export const ALL_ITEM_TYPE = `/MasItemType/getByAllMasItemTypeStatus`;
export const STORE_GROUP = `/masStoreGroup`;
export const ALL_STORE_GROUP = `/masStoreGroup/getByAllId`;
export const SUBCHARGE = `/sub-charge-code`;
export const ALL_SUBCHARGE = `/sub-charge-code/getAllSubCharge/`;
export const INVESTIGATION_PRICE_DETAILS = `/investigation-price-details`;
export const ALL_INVESTIGATION = `/DgMasInvestigation/getAll`;
export const ALL_INVESTIGATION_PRICE_DETAILS = `/investigation-price-details/getAllPriceDetails`;
export const MAS_INVESTIGATION = `/DgMasInvestigation`;
export const MAS_PACKAGE_INVESTIGATION = `/investigation-package`;
export const LAB_REGISTRATION = `/lab/laboratoryRegistration`;
export const UPDATE_LAB_REGISTRATION = `/lab/updateDetailsAndBookingLaboratory`;
export const INVESTIGATION_PACKAGE_Mapping = `/package-investigation-mapping`;
export const INVESTIGATION_PACKAGE_API = `/investigation-package`;
export const LAB = `/lab`;
export const OPD_TEMPLATE = `/opdTemplate`;
export const Store_Internal_Indent = `/storeInternalIndent`;

export const RADIOLOGY = `/radiology`;
export const REGISTER_AND_ADD_RADIOLOGY_INVESTIGATION = `${RADIOLOGY}/registerWithInv`;
export const REGISTER_RADIOLOGY = `${RADIOLOGY}/radiologyRegistration`;
export const UPDATE_RADIOLOGY = `${RADIOLOGY}/updateDetailsAndBookingRadiology`;
export const CANCEL_OR_COMPLETE_RADIOLOGY_INVESTIGATION = `${RADIOLOGY}/cancelOrCompleteInvestigationRadiology`;

export const LAB_INVESTIGATIONS_REPORT_ALL_URL = `${LAB}/investigationsReport/all`;
export const PACS_STUDY_LIST_GET_API = `${RADIOLOGY}/getPACSStudyList`;
export const GET_WEASIS_LAUNCH_URL_API = `/api/pacs/launch-url`;
export const RADIOLOGY_ORDER_TRACKING_BY_INPATIENT_ID = `${RADIOLOGY}/orderTrackingByInpatientIdOrAccesionNo`;

export const ITEM_CLASS = {
  TABLET: 1,
  CAPSULE: 2,
  EARDROPS: 7,
  LIQUID: 15,
  EYEEARDROPS: 52,
  SYRUP: 57,
};

export const DRUG_TYPE = {
  SOLID: [ITEM_CLASS.TABLET, ITEM_CLASS.CAPSULE],
  LIQUID: [
    ITEM_CLASS.EARDROPS,
    ITEM_CLASS.LIQUID,
    ITEM_CLASS.EYEEARDROPS,
    ITEM_CLASS.SYRUP,
  ],
};

//For Department Master showing that ward category dropdown on the basis of Department Type as Ward
export const WARD_ID = 10;
export const MAS_ROOM_CATEGORY = `${MASTERS}/mas-room-category`;
export const MAS_BED_STATUS = `${MASTERS}/mas-bed-status`;
export const MAS_WARD_ROOM_TARIFF = `${MASTERS}/masWardRoomTariff`;


export const MAS_WARD_CATEGORY = `${MASTERS}/masWardCategory`;
export const MAS_ADMISSION_CATEGORY = `${MASTERS}/masAdmissionCategory`;
export const MAS_ADMISSION_CATEGORY_GET_ALL = `${MAS_ADMISSION_CATEGORY}/getAll/1`;
export const MAS_ADMISSION_TYPE = `${MASTERS}/masAdmissionType`;
export const MAS_ADMISSION_TYPE_GET_ALL = `${MAS_ADMISSION_TYPE}/getAll/1`;
export const MAS_ADMISSION_SOURCE = `${MASTERS}/masAdmissionSource`;
export const MAS_ADMISSION_SOURCE_GET_ALL = `${MAS_ADMISSION_SOURCE}/getAll/1`;
export const MAS_PATIENT_CONDITION = `${MASTERS}/masPatientCondition`;
export const MAS_PATIENT_CONDITION_GET_ALL = `${MAS_PATIENT_CONDITION}/getAll/1`;

export const MAS_IP_NURSING_ASSESSMENT_VALUE = `${MASTERS}/masIpNursingAssessmentValue`;
export const MAS_IP_NURSING_ASSESSMENT_VALUE_GET_ALL = `${MAS_IP_NURSING_ASSESSMENT_VALUE}/getAll/1`;

export const MAS_IPD_SERVICE_CATEGORY = `${MASTERS}/ipdCategory`;
export const MAS_IPD_SERVICE_SUBCATEGORY = `${MASTERS}/ipdServiceSubcategory`;
export const MAS_TRANSFER_REASON = `${MASTERS}/transferReason`;
export const MAS_TRANSFER_REASON_GET_ALL = `${MAS_TRANSFER_REASON}/getAll/1`;
export const MAS_PATIENT_DISCHARGE_CONDITION = `${MASTERS}/masPatientDischargeCondition`;
export const MAS_DISCHARGE_REASON = `${MASTERS}/masDischargeReason`;
export const MAS_DISCHARGE_REASON_GET_ALL = `${MAS_DISCHARGE_REASON}/getAll/1`;

//OPD
export const OPTH_MAS_DISTANCE_VISION = `${MASTERS}/opthMasDistanceVision/getAll/1`;
export const OPTH_MAS_NEAR_VISION = `${MASTERS}/opthMasNearVision/getAll/1`;
export const MAS_BED_COUNT = `${MASTERS}/masBedCount`;
export const WARD_DEPARTMENT_GET_ALL_BY_CATEGORY = `${MASTERS}/ward-department/getAllBy`;
export const MAS_MEDICAL_HISTORY_GET_ALL = `${MASTERS}/masMedicalHistory/getAll/1`;
export const MAS_SYMPTOMS_GET_ALL = `${MASTERS}/masSymptoms/getAllSymptoms/1`;
export const MAS_TREATMENT_ADVISE_GET_ALL = `${MASTERS}/masTreatmentAdvise/getAll`;
export const MAS_OPD_MEDICAL_ADVISE_GET_ALL = `${MASTERS}/masOpdMedicalAdvise/getAll`;

export const DOCTOR_BY_DEPARTMENT = `${DOCTOR}/doctorsByDepartment`;
export const MAS_OPD_SESSION_GET_ALL = `${MAS_OPD_SESSION}/getAll/1`;
export const MAS_DEPARTMENT_GET_ALL = `${MAS_DEPARTMENT}/getAll/1`;
export const MAS_FREQUENCY_GET_ALL = `${MAS_FREQUENCY}/getAll/1`;
export const MAS_ROUTE = `${MASTERS}/masRoute`;
export const MAS_ROUTE_GET_ALL = `${MAS_ROUTE}/getAll/1`;
export const MAS_WARD_CATEGORY_GET_ALL = `${MAS_WARD_CATEGORY}/getAll/1`;
export const MAS_WARD_GET_ALL = `${MASTERS}/masWard/getAll/0`;
export const MAS_WARD_GET_ALL_ACTIVE = `${MASTERS}/masWard/getAll/1`;
export const MAS_WARD_STATUS = `${MASTERS}/masWard/status`;
export const MAS_WARD_UPDATE = `${MASTERS}/masWard/update`;
export const MAS_WARD_CREATE = `${MASTERS}/masWard/create`;
export const MAS_WARD_GET_BY_ID = `${MASTERS}/masWard/getById`;
export const MAS_WARDS_GET_BY_ID = `${MASTERS}/masWard/getByCategory`;


export const MAS_INVESTIGATION_UNIQUE_TYPES = `${MAS_INVESTIGATION}/investigationCategoryTypes`;
export const MAS_INVESTIGATION_BY_MAIN_CHARGE_CODE = `${MAS_INVESTIGATION}/dgMasInvestigationByMainChargeCodeId`;
export const MAS_INVESTIGATION_GET_ALL = `${MAS_INVESTIGATION}/dynamic/all`;
export const OPD_TREATMENT_TEMPLATE_GET_ALL = `${OPD_TEMPLATE}/getAllTreatmentTemplate/1`;
export const OPD_TEMPLATE_GET_ALL_PATH = `${OPD_TEMPLATE}/getAll`;
export const OPD_TEMPLATE_GET_ALL_INVESTIGATIONS_TEMPLATES = `${OPD_TEMPLATE}/getInvestigationsTemplates`;
export const OPD_TEMPLATE_UPDATE_INVESTIGATIONS_TEMPLATE = `${OPD_TEMPLATE}/updateOpdTemplateInvestigation`;
export const OPD_TEMPLATE_SAVE = `${OPD_TEMPLATE}/saveInvestigationTemplate`;
export const OPD_TEMPLATE_UPDATE_TREATMENT = `${OPD_TEMPLATE}/updateOpdTemplateTreatment`;
export const OPD_TEMPLATE_UPDATE = `${OPD_TEMPLATE}/update-opdTemplate`;
export const PATIENT_ACTIVE_VISIT_SEARCH = `${OPD_PATIENT}/activeVisit/search`;
export const PATIENT_UPDATE_STATUS = `${OPD_PATIENT}/update-status`;
export const PATIENT_OPD_BY_VISIT = `${OPD_PATIENT}/getOpdByVisit`;
export const GET_PATIENT_PRESCRIPTION_DETAILS = `/opd/getPatientPrescriptionDetails`;
export const GET_RECALL_OPD_PATIENTS_LIST = `/opd/getRecallOpdPatientVisitList`;
export const GET_RECALL_PATIENT_DETAILS = `/opd/recallPatientDetailsByVisit`;
export const UPDATE_RECALL_PATIENT = `/opd/update-recall-patient`;
export const GET_ALL_DRUGS_BY_SECTION = `${MAS_DRUG_MAS}/getAllBySectionOnlyDynamic`;

export const MAS_OPERATION_THEATRE_GET_ALL = `${MASTERS}/operationTheatre/getAll`;
export const CHECK_DAY_AVAILABLE_VALIDITY = `/opd/otDayAllocation/checkAvailability`;
export const SAVE_OT_REQUEST = `/otController/saveOtRequest`;
export const PENDING_FOR_REVIEW_OT_LIST = `/otController/pendingForReviewOtList`;
export const SAVE_ACCEPT_REJECT_OT = `/otController/saveAcceptAndReject`;
export const OT_BOOKING_HISTORY = `/otController/bookingHistory`;
export const OT_TEAM_MEMBER = `/otController/teamMember`;
export const GET_OT_DASHBOARD = `/otController/dashboard`;
export const GET_OT_DEPARTMENTS = `/otController/departments`;
export const SENT_TO_OT = `/otController/otPatientTransaction`;
export const OT_PATIENT_RECEIPT_LIST = `/otController/patientReceiptList`;
export const PATIENT_RECEIVED_IN_OT_LIST = `/otController/patientReceivedInOtList`;
export const SUBMIT_OT_CHECKLIST = `/otController/submitOtChecklist`;
export const GET_OT_CHECKLIST = `/otController/getOtChecklist`;
export const PAC_PENDING_LIST = `/otController/pacPendingList`;
export const PAC_ASSESSMENT = `/otController/pacAssessment`;
export const PAC_ASSESSMENT_BY_BOOKING = `${PAC_ASSESSMENT}/booking`;
export const RESCHEDULE_OT_BOOKING = `/otController/reschedule`;
export const CANCEL_OT_BOOKING = `/otController/cancel`;
export const PATIENT_SURGERY_WORKLIST = `/otController/patientSurgeryWorklist`;
export const SURGERY_ANAESTHESIA = `/otController/surgeryAnaesthesia`;
export const SURGERY_DRUG = `/otController/surgeryDrug`;
export const SURGERY_CONSUMABLE = `/otController/surgeryConsumable`;
export const SURGERY_DETAIL = `/otController/surgeryDetail`;
export const SURGERY_SIGNOUT = `/otController/surgeryDetail/signout`;
export const SURGERY_HISTORY = `/otController/surgeryHistory`;
export const PATIENT_OT_BOOKINGS = `/otController/patientOtBookings`;
export const OT_BOOKING_STATUS_LOG = `/otController/bookingStatusLog`;
export const POST_OPERATIVE_LIST = `/otController/postOperative`;
export const POST_OPERATIVE_RECOVERY = `/otController/postOperativeRecovery`;
export const POST_RECOVERY_VITALS = `/otController/postRecovery/vitals`;
export const POST_RECOVERY_BED_TRANSFER = `/otController/postRecovery/bedTransfer`;
export const POST_RECOVERY_PATIENT_TRANSFER = `/otController/postRecovery/patientTransfer`;
export const SURGERY_DRUG_CONSUMABLE_TEMPLATE = `/otController/surgeryDrugConsumableTemplate`;
export const MAS_OT_CHECKLIST = `${MASTERS}/otChecklist`;
export const MAS_CONSENT_TYPE = `${MASTERS}/consentType`;
export const MAS_SURGERY_GET_ALL = `${MASTERS}/masSurgery/getAll`;
export const MAS_CARE_LEVEL = `${MASTERS}/mas-care-level`;
export const MAS_BED_TYPE = `${MASTERS}/masBedType`;
export const MAS_ROOM = `${MASTERS}/mas-room`;
export const MAS_BED = `${MASTERS}/masBed`;
export const MAS_PROCEDURE_TYPE = `${MASTERS}/masProcedureType`;
export const MAS_PROCEDURE = `${MASTERS}/masProcedure`;
export const MAS_MEDICAL_HISTORY = `${MASTERS}/masMedicalHistory`;
export const MAS_TREATMENT_ADVISE = `${MASTERS}/masTreatmentAdvise`;
export const MAS_MEAL_TYPE = `${MASTERS}/masMealType`;
export const MAS_DIET_SCHEDULE = `${MASTERS}/masDietSchedule`;
export const MAS_DIET_TYPE = `${MASTERS}/masDietType`;
export const MAS_DIET_TYPE_GET_ALL = `${MAS_DIET_TYPE}/getAll/1`;
export const MAS_DIET_PREFERENCE = `${MASTERS}/masDietPreference`;
export const MAS_DIET_PREFERENCE_GET_ALL = `${MAS_DIET_PREFERENCE}/getAll/1`;
export const MAS_INTAKE_ITEM = `${MASTERS}/masIntakeItem`;
export const MAS_INTAKE_TYPE = `${MASTERS}/masIntakeType`;
export const MAS_PATIENT_ACUITY = `${MASTERS}/masPatientAcuity`;
export const MAS_OUTPUT_TYPE = `${MASTERS}/masOutputType`;
export const PRINT = `/print`;
export const MAS_ADMISSION_STATUS = `${MASTERS}/masAdmissionStatus`;
export const MAS_SPECIALTY = `${MASTERS}/masSpecialty`;
export const MAS_BILLING_POLICY = `${MASTERS}/billingPolicy`;
export const OPTH_SPECTACLE_USE = `${MASTERS}/opthMasSpectacleUse`;
export const OB_BOOKED_STATUS = `${MASTERS}/obMasBookedStatus`;
export const MAS_TOOTH_CONDITION = `${MASTERS}/masToothCondition`;
export const LAB_AMENDMENT_TYPE_API = `${MASTERS}/lab-amendment-type`;
export const MAS_PATIENT_PREPARATION = `${MASTERS}/patient-preparation`;
export const MAS_TONSIL_GRADE = `${MASTERS}/entMasTonsilGrade`;
export const MAS_OB_TRIMESTER = `${MASTERS}/obMasTrimester`;
export const MAS_QUESTION_HEADING = `${MASTERS}/masQuestionHeading`;
export const MAS_BLOOD_DONATION_TYPE = `${MASTERS}/masBloodDonationType`;
export const MAS_BLOOD_UNIT = `${MASTERS}/masBloodUnitStatus`;
export const MAS_BLOOD_COMPONENT = `${MASTERS}/masBloodComponent`;
export const MAS_BLOOD_COMPONENT_GET_ALL = `${MAS_BLOOD_COMPONENT}/getAll/1`;
export const MAS_BLOOD_COMPATIBILITY = `${MASTERS}/masBloodCompatibility`;
export const MAS_BLOOD_BAG_TYPE = `${MASTERS}/masBloodBagType`;
export const MAS_CROSS_MATCH_TYPE = `${MASTERS}/masCrossMatchType`;
export const MAS_BLOOD_COLLECTION = `${MASTERS}/masBloodCollectionType`;
export const MAS_MENSTRUAl_PATTERN = `${MASTERS}/gynMasMenstrualPattern`;
export const MAS_CERVIX_CONSISTENCY = `${MASTERS}/ObMasCervixConsistency`;
export const MAS_BLOOD_DONATION_STATUS = `${MASTERS}/masBloodDonationStatus`;
export const MAS_BAG_TYPE = `${MASTERS}/masBloodBagType`;
export const BILLING = `${LAB}/billingStatus`;
export const MAS_OB_CONCEPTION = `${MASTERS}/obMasConception`;
export const MAS_CERVIX_POSITION = `${MASTERS}/ObMasCervixPosition`;
export const MAS_OPTH_COLOR_VISION = `${MASTERS}/opthMasColorVision`;
export const MAS_OP_PELVIS_TYPE = `${MASTERS}/obMasPelvisType`;
export const MAS_PRESENTATION = `${MASTERS}/obMasPresentation`;
export const MAS_STERILISATION = `${MASTERS}/gynMasSterilisation`;
export const MAS_STATION_PRESENTATION = `${MASTERS}/obMasStationPresenting`;
export const MAS_OPTH_LENSTYPE = `${MASTERS}/opthMasLensType`;
export const MAS_OPD_QUESTION = `${MASTERS}/opdQuestionMaster`;
export const MAS_OPTH_DISTANCE = `${MASTERS}/opthMasDistanceVision`;
export const MAS_MENARCHE_AGE = `${MASTERS}/gynMasMenarcheAge`;
export const MAS_OPTH_SPECTACLE_USE = `${MASTERS}/opthMasSpectacleUse`;
export const MAS_EAR_CANAL = `${MASTERS}/entMasEarCanal`;
export const MAS_ENT_RINNE = `${MASTERS}/entMasRinne`;
export const MAS_OPTH_NEAR_VISION = `${MASTERS}/opthMasNearVision`;
export const MAS_OB_CONSANGUINITY = `${MASTERS}/obMasConsanguinity`;
export const MAS_GYN_FLOW = `${MASTERS}/gynMasFlow`;
export const MAS_ENT_SEPTUM = `${MASTERS}/entMasSeptum`;
export const MAS_OB_PVLIQUOR = `${MASTERS}/ObMasPvLiquor`;
export const MAS_ENT_MUCOSA = `${MASTERS}/entMasMucosa`;
export const MAS_OB_PVMEMBRANE = `${MASTERS}/ObMasPvMembrane`;
export const MAS_COMMON_STATUS = `${MASTERS}/mas-common-status`;
export const ENT_MAS_TM_STATUS = `${MASTERS}/entMasTmStatus`;
export const OB_MAS_IMMUNISED_STATUS = `${MASTERS}/obMasImmunisedStatus`;
export const MAS_GYN_POPSMEAR = `${MASTERS}/gynMasPapSmear`;
export const MAS_ENT_WEBER = `${MASTERS}/entMasWeber`;
export const XRAY_MODALITY = 84;
export const USG_MODALITY = 85;
export const MRI_MODALITY = 87;
export const CT_MODALITY = 86;
export const PET_MODALITY = 91;

export const GET_PREVIOUS_OPD_VISIT_HISTORY = `/opd/getPreviousOpdVisitHistory`;
export const GET_PREVIOUS_OPD_VITALS_DETAILS_HISTORY = `/opd/getPreviousOpdVitalsDetailsHistory`;
export const GET_PREVIOUS_OPD_PSYCHIATRIST_DETAILS_HISTORY = `/opd/getPreviousOpdPsychiatristDetailsHistory`;

// Constants for date validation for Lab report
export const MAX_MONTHS_BACK = 4; // 4 months maximum back date
export const MAX_DAYS_BACK = MAX_MONTHS_BACK * 30;

//Blood bank
export const DONOR_REGISTER = `/bloodBank/registerDonor`;
export const DONOR_SEARCH_LIST = `/bloodBank/getAllDonorScreeningResultList`;
export const GET_DONOR_AND_SCREENING_DETAILS = `/bloodBank/getDonorAndScreeningDetails`;
export const UPDATE_DONOR_AND_SCREENING = `/bloodBank/updateDonorAndAddNewScreening`;
export const GET_PENDING_COLLECTION_LIST = `/bloodBank/pendingBloodCollectionList`;
export const GET_PENDING_COLLECTION_DETAILS = `/bloodBank/pendingBloodCollectionDetails`;
export const PENDING_COMPONENT_GENERATION_LIST = `/bloodBank/pendingComponentGenerationList`;
export const SAVE_BLOOD_COLLECTION_DATA = `/bloodBank/saveBloodCollection`;
export const CREATE_BLOOD_REQUEST = `/bloodBank/createBloodRequest`;
export const GET_BLOOD_REQUEST_TRACKING = `/bloodBank/getBloodRequestTrackingList`;
export const GET_PENDING_BLOOD_REQUESTS = `/bloodBank/getAllPendingBloodRequests`;
export const GET_AVAILABLE_INVENTORY_UNITS = `/bloodBank/getAvailableInventoryUnits`;
export const ALLOCATE_BLOOD_UNITS = `/bloodBank/allocateBloodUnits`;
export const GET_ALLOCATED_BLOOD_REQUEST_LIST = `/bloodBank/getAllocatedBloodRequestList`;
export const SAVE_CROSSMATCH = `/bloodBank/saveCrossmatch`;
export const GET_PENDING_BLOOD_ISSUE = `/bloodBank/getPendingBloodIssue`;
export const SAVE_BLOOD_ISSUE = `/bloodBank/issueBlood`;
export const ACKNOWLEDGE_BLOOD_REQUEST = `/bloodBank/acknowledgeBloodRequest`;
export const UPDATE_BLOOD_ISSUE_AND_TRACKING_STATUS = `/bloodBank/updateBloodIssueAndTrackingStatus`;
export const GET_FAILURE_REASONS = `${MASTERS}/masComponentFailureReason`;
export const COMPONENT_GENERATION_FAIL = "/bloodBank/componentGenerationFail";
export const COMPONENT_GENERATION_PASS = "/bloodBank/componentGenerationPass";
export const GET_BLOOD_COMPONENTS = `${MASTERS}/masBloodComponent`;
export const GET_BLOOD_TEST_MASTER = `${MASTERS}/masBloodTest`;
export const PENDING_MANDATORY_TESTING_LIST =
  "/bloodBank/pendingForMandatoryTestingList";
export const SAVE_MANDATORY_TESTING = "/bloodBank/mandatoryTestingTestEntry";
export const BANK_BLOOD_STOCK_AVAILABILITY = `/bloodBank/bloodBankStockAndAvailability`;
export const STOCK_REPORT_SUMMARY = `${ALL_REPORTS}/stockReportSummary`;
export const STOCK_REPORT_DETAIL = `${ALL_REPORTS}/stockReportDetail`;

//Employee
export const CREATE_EMPLOYEE = `/employee/createEmployee`;
export const UPDATE_EMPLOYEE = `/employee/updateEmployee`;
export const CREATE_APPROVE_EMPLOYEE = `/employee/createAndApproveEmployee`;
export const GET_ALL_EMPLOYEES = `/employee/getAllEmployees`;
export const GET_EMPLOYEE_BY_ID = `/employee/getEmployeeById`;
export const GET_EMPLOYEE_PROFILE = `/employee/getEmployeeProfileImage`;
export const VIEW_EMPLOYEE_DOCUMENT = `/employee/viewEmployeeDocument`;
export const GET_EMPLOYEE_BY_STATUS = `/employee/getEmployeesByStatus`;
export const APPROVE_EMPLOYEE = `/employee/approveEmployee`;

export const MAS_BLOOD_TEST = `${MASTERS}/masBloodTest`;

//patient Registration
export const PATIENT_IMAGE_UPLOAD = `/registration/uploadPatientImage`;
export const PATIENT_REGISTRATION = `/registration/createPatient`;
export const PATIENT_FOLLOW_UP = `/registration/updatePatient`;
export const FOLLOWUP_PATIENTS_LIST = `/registration/searchPatient`;
export const SEARCH_PATIENT = `/patient/search`;
export const CHECH_DUPLICATE_PATIENT = `/registration/checkDuplicatePatient`;
export const CANCEL_APPOINTMENT = `/registration/cancelAppointment`;
export const RESCHEDULE_APPOINTMENT = `/registration/rescheduleAppointment`;
export const PATIENT_FOLLOW_UP_DETAILS = "/registration/getPatientDetails";
export const GET_CANCELLED_APPOINTMENTS =
  "/registration/getCancelledAppointments";
export const BILLING_REFUND_PATIENT_LIST = `/billing/billingRefundPatientList`;
export const PATIENT_BILLING_REFUND_DETAILS = `/billing/patientBillingRefundDetails`;
export const GET_TOKENS = `/registration/getAppointmentSlots`;
export const SET_VITALS = `/patient/saveVitalDetails`;

//OPD
export const GET_PRECONSULTATION_LIST = `/opd/getPendingPreConsultations`;
export const GET_WAITING_LIST = `/opd/getOpdWaitingList`;
export const OPD_CREATE_PATIENT_DETAILS = `/opd/createOpdPatientDetails`;
export const OPD_CASE_SHEET_REPORT = `${ALL_REPORTS}/opdCaseSheetReport`
export const GET_OPD_REPORTS_LIST = "/opd/getOpdReportsList"
export const OPD_PRESCRIPTION_SLIP_REPORT = `${ALL_REPORTS}/opdPrescriptionSlip`
export const PRESCRIPTION_INVOICE_REPORT = `${ALL_REPORTS}/prescriptionInvoice`


//billing
export const RADIOLOGY_SERVICE_CATAGORY = "RAD_SC";
export const OPD_SERVICE_CATAGORY = "OPD_SC";
export const LAB_SERVICE_CATAGORY = "LAB_SC";
export const SAC_CODE_REGISTRATION = "REG110";

//ENT
// export const ENT_DEPARTMENT_ID = 859;
export const ENT_DEPARTMENT_CODE = "ENT";
export const GET_ENT_DETAILS_BY_VISIT = `/opd/getEntDetailsByVisit`;
export const SAVE_ENT_DETAILS = "/opd/saveOrUpdateEntDetails";


//OB&G
// export const OBG_DEPARTMENT_ID = 858;
export const OBG_DEPARTMENT_CODE = "GYNAE";
export const GET_OBG_EXAMINATION_DETAIL = "/opd/getOBGDetailsByVisit";
export const SAVE_OBG_DETAILS = "/opd/saveOrUpdateOBGDetails";

//OPTHALMOLOGY
// export const OPHTHALMOLOGY_DEPARTMENT_ID = 860;
export const OPHTHALMOLOGY_DEPARTMENT_CODE = "OPHTH";
export const GET_OPTHALMOLOGY_EXAMINATION_DETAIL = `/opd/getOphthalmologyExaminationDetail`;

//Dental
// export const DENTAL_DEPARTMENT_ID = 47;
export const DENTAL_DEPARTMENT_CODE = "DNTL";
export const GET_DENTAL_EXAMINATION_DETAIL = `/opd/getDentalExaminationDetail`;

export const PROCESS_OPD_PAYMENT = `/billing/processOpdPayment`;
export const PROCESS_LAB_PAYMENT = `/billing/processLabPayment`;
export const PROCESS_RADIOLOGY_PAYMENT = `/billing/processRadiologyPayment`;
export const PENDING_BILLINGS_BY_CATAGORY = `/billing/pendingBillingsByCategory`;
export const LAB_RADIO_BILLING_DETAILS =
  "/billing/getLabRadiologyBillingDetails";
export const OPD_PATIENT_BILL_DETAILS = `/billing/OPDPatientBillDetails`;
export const INVOICE_REPORTS = `/billing/searchInvoiceDetails`;

export const PENDING_BILLING_PATIENTS = `/billing/pendingBillingPatients`;

export const RADIOLOGY_TEMPLATE = "/master/radiologyTemplate";
export const INVENTORY = `/inventory`;
export const GET_STORE_ISSUE_LIST = `${INVENTORY}/storeIssueM/list`;

export const SECTION_CODE_FOR_DRUGS = "DRUG";
export const SECTION_CODE_FOR_NON_DRUGS = "NON_DRUG";


export const MAS_BLOOD_COLLECTION_TYPE = `${MASTERS}/masBloodCollectionType`;
export const GENERAL = "/general";
export const GET_MODALITY_DROPDOWN_WRT_DEPARTMENT = `${GENERAL}/getModalityDetailsByDepartment`;
export const REQUEST_PARAM_CODE = "code";
export const RADIOLOGY_DEPARTMENT_CODE = "RAD";
export const LABORATORY_DEPARTMENT_CODE = "LAB";


export const RADIOLOGY_REPORT_END_URL = `${ALL_REPORTS}/radiologyReport`;
export const REQUEST_PARAM_FLAG = `flag`;
export const REQUEST_PARAM_RAD_ORDER_DT_ID = `radOrderDtId`;
export const STATUS_Y = `Y`;
export const STATUS_N = `N`;
export const STATUS_S = `S`;
export const STATUS_P = `P`;
export const STATUS_D = `D`;
export const STATUS_X = `x`;
export const TEMPLATE_LIST_GET_BY_ID = `${MASTERS}/templateList`;
export const RADIOLOGY_REPORT_SAVE_URL = `${RADIOLOGY}/saveDetailsReportForRadiology`;
export const RADIOLOGY_REPORT_GET_URL = `${RADIOLOGY}/getDetailsReportForRadiology`;
export const REQUEST_PARAM_STATUS = "status";

export const GET_ALL_ACT_MAS_DEPT_FOR_DROPDOWN_END_URL = `${MAS_DEPARTMENT}/allForDropdowns`;
export const REGISTRATION = `/registration`;
export const REQUEST_PARAM_FROM_DATE = "fromDate";
export const REQUEST_PARAM_TO_DATE = "toDate";
export const REQUEST_PARAM_DEPARTMENT_ID = "departmentId";
export const REQUEST_PARAM_DOCTOR_ID = "doctorId";
export const REQUEST_PARAM_HOSPITAL_ID = "hospitalId";
export const REQUEST_PARAM_PATIENT_ID = "patientId";
export const REQUEST_PARAM_IN_PATIENT_ID = "inPatientId";
export const REQUEST_PARAM_DEPARTMENT_TYPE_CODE = "departmentTypeCode";
export const REQUEST_PARAM_DEPARTMENT_TYPE = "departmentType";
export const REQUEST_PARAM_GENDER_ID = "genderId";
export const REQUEST_PARAM_ICD_ID = "icdId";
export const REQUEST_PARAM_PAGE = "page";
export const REQUEST_PARAM_SIZE = "size";
export const REQUEST_PARAM_CANCELLATION_ID = "cancellationId";
export const REQUEST_PARAM_CANCELLATION_REASON_ID = "cancellationReasonId";
export const ELEMENT_SIZE_PER_PAGE_FOR_ICD = 20;
export const ACTIVE_STATUS_FOR_DROPDOWN = "1";
export const REQUEST_PARAM_SEARCH = "search";

export const GET_APPOINTMENT_SUMMARY_REPORT_END_URL = `${REGISTRATION}/getAppointmentSummaryReport`;
export const APPOINTMENT_SUMMARY_DEPT_REPORT_END_URL = `${ALL_REPORTS}/appointSummaryDeptDash`;
export const APPOINTMENT_SUMMARY_DOCTOR_REPORT_END_URL = `${ALL_REPORTS}/appointSummaryDoctorDash`;
export const DAILY_CANCELLATION_REPORT_END_URL = `${ALL_REPORTS}/dailyCancellation`;
export const OPD_REGISTER_END_URL = `${ALL_REPORTS}/opdRegister`;
export const MAS_GENDER_GET_ALL_END_URL = `${MASTERS}/gender/getAll`;
export const MAS_ICD_GET_ALL_END_URL = `${MASTERS}/masIcd/all`;
export const OPD_BILLING_REGISTER_END_URL = `${ALL_REPORTS}/opdBillingRegister`;
export const LAB_BILLING_REGISTER_END_URL = `${ALL_REPORTS}/labBillingRegister`;
export const RADIOLOGY_BILLING_REGISTER_END_URL = `${ALL_REPORTS}/radiologyBillingRegister`;
export const NIS_MEDICINE_REGISTER_REPORT_URL = `${ALL_REPORTS}/nisMedicineRegister`;
export const NIS_MEDICINE_REPORT_URL = `${ALL_REPORTS}/nisMedicineReport`;
export const DAILY_CASH_COLLECTION_END_URL = `${ALL_REPORTS}/dailyCashCollection`;
export const CASHIER_WISE_COLLECTION_END_URL = `${ALL_REPORTS}/cashierWiseCollection`;
// Update path as needed

export const MAS_BLOOD_INVENTORY_STATUS = `${MASTERS}/masBloodInventoryStatus`;

export const MAS_COMPONENT_FAILURE_REASON = `${MASTERS}/masComponentFailureReason`;

export const SAVE_PENDING_SAMPLES_FOR_COLLECTION_END_URL = `${LAB}/savePendingSamplesForCollection`;
export const GET_PENDING_SAMPLE_HEADERS_FOR_COLLECTION_END_URL = `${LAB}/pendingSampleForCollection/headers`;
export const GET_PENDING_SAMPLE_DETAILS_FOR_COLLECTION_END_URL = `${LAB}/pendingSampleForCollection/details`;
export const GET_PENDING_SAMPLE_HEADERS_FOR_SAMPLE_VALIDATION_END_URL = `${LAB}/pendingSampleForValidation/headers`;
export const GET_PENDING_SAMPLE_DEATAILS_FOR_SAMPLE_VALIDATION_END_URL = `${LAB}/pendingSampleForValidation/details`;
export const SAMPLE_VALIDATION_END_URL = `${LAB}/sampleValidate`;

export const PENDING_SAMPLE_HEADERS_FOR_RESULT_VALIDATION_END_URL = `${LAB}/pendingSampleForResultValidation/headers`;
export const PENDING_INVESTIGATIONS_FOR_RESULT_VALIDATION_END_URL = `${LAB}/investigationsForResultValidation/details`;
export const PENDING_SUB_INVESTIGATIONS_FOR_RESULT_VALIDATION_END_URL = `${LAB}/subInvestigationsForResultValidation/details`;
export const FIXED_VALUE_DROPDOWNS_END_URL = `${LAB}/fixedValues/dropdown`;
export const RESULT_VALIDATE_END_URL = `${LAB}/resultValidate`;

export const PENDING_SAMPLE_HEADERS_FOR_RESULT_ENTRY_END_URL = `${LAB}/pendingSampleForResultEntry/headers`;
export const PENDING_INVESTIGATIONS_FOR_RESULT_ENTRY_END_URL = `${LAB}/investigationsForResult/details`;
export const PENDING_SUB_INVESTIGATIONS_FOR_RESULT_ENTRY_END_URL = `${LAB}/subInvestigationsForResult/details`;
export const SAVE_RESULT_ENTRY_END_URL = `${LAB}/saveResultEntry`;

export const PENDING_SAMPLE_HEADERS_FOR_RESULT_UPDATE_END_URL = `${LAB}/resultUpdate/headers`;
export const PENDING_INVESTIGATIONS_FOR_RESULT_UPDATE_END_URL = `${LAB}/investigationsForResultUpdate/details`;
export const PENDING_SUB_INVESTIGATIONS_FOR_RESULT_UPDATE_END_URL = `${LAB}/subInvestigationsForResultUpdate/details`;
export const UPDATE_RESULT_END_URL = `${LAB}/updateResult`;

export const REQUEST_PARAM_ORDER_HD_ID = "orderHdId";
export const REQUEST_PARAM_SAMPLE_COLLECTION_HD_ID = "sampleCollectionHeaderId";
export const REQUEST_PARAM_RESULT_ENTRY_HD_ID = "resultEntryHeaderId";
export const REQUEST_PARAM_RESULT_ENTRY_DT_ID = "resultEntryDetailId";
export const REQUEST_PARAM_INVESTIGATION_ID = "investigationId";
export const REQUEST_PARAM_SUB_INVESTIGATION_ID = "subInvestigationId";
export const REQUEST_PARAM_PATIENT_NAME = "patientName";
export const REQUEST_PARAM_MOBILE_NO = "patientMobileNumber";
export const REQUEST_PARAM_GENDER_CODE = "genderCode";
export const REQUEST_PARAM_AGE = "age";
export const REQUEST_PARAM_SUB_CHARGE_CODE_ID = "subChargeCodeId";

export const MAS_CONTAINER_DROPDOWN_END_URL = `${DG_MAS_COLLECTION}/getAll`;
export const LAB_AMENDMENT_ALL_TYPE = `${MASTERS}/lab-amendment-type/all`;
export const MAS_SUB_CHARGE_CODE_DROPDOWN_END_URL = `${MAS_SUB_CHARGE_CODE}/getAll/${ACTIVE_STATUS_FOR_DROPDOWN}`;
export const REJECTED_INVESTIGATIONS_END_URL = `${LAB}/rejectedInvestigations`;
export const REJECTED_INVESTIGATIONS_REPORT_URL = `${ALL_REPORTS}/sampleRejection`;
export const PENDING_INVESTIGATIONS_REPORT_URL = `${ALL_REPORTS}/pendingInvestigation`;
export const PENDING_INVESTIGATIONS_END_URL = `${LAB}/incompleteInvestigations`;
export const ORDER_TRACKING_END_URL = `${LAB}/orderTracking`;
export const LAB_REPORT_URL_WRT_ORDER_HD = `${ALL_REPORTS}/labInvestigationReport`;
export const AMENDMENT_REPORT_URL = `${ALL_REPORTS}/resultAmendment`;
export const AMENDMENT_AUDIT_END_URL = `${LAB}/amendAudit/result`;
export const MAS_INVESTIGATION_DROPDOWN = `${MAS_INVESTIGATION}/mas-investigation/all`;
export const INVESTIGATIONS_END_URL = `${LAB}/investigationsReport/all`;
export const TAT_DETAIL_END_URL = `${LAB}/lab-tat/details`;
export const TAT_DETAIL_REPORT_URL = `${ALL_REPORTS}/detailTat`;
export const TAT_SUMMARY_REPORT_URL = `${ALL_REPORTS}/summaryTat`;
export const TAT_SUMMARY_END_URL = `${LAB}/lab-tat/summary`;
export const LAB_ORDER_TRACKING_WRT_PATIENT_ID_GET_URL = `${LAB}/orderTrackingByPatientId`;

//opening balance entry

export const OPENING_BALANCE_REPORT_URL = `${ALL_REPORTS}/openingBalanceReport`;
export const SAVE_OPENING_BALANCE_ENTRY = `${INVENTORY}/openingBalanceEntry/save`;
export const SUBMIT_OPENING_BALANCE_ENTRY = `${INVENTORY}/openingBalanceEntry/submit`;
export const GET_DEPARTMENT_BY_ID = `${MAS_DEPARTMENT}/getById`;
export const GET_CURRENT_USER_PROFILE_BY_NAME = `/authController/getUsersForProfile`;
export const GET_ALL_BRANDS_FOR_DROPDOWN = `${MASTERS}/brands`;
export const GET_ALL_MANUFACTURER_FOR_DROPDOWN = `${MASTERS}/manufacturers`;
export const REQUEST_PARAM_SECTION_ID = "sectionId";
export const REQUEST_PARAM_SECTION_CODE = "sectionCode";
export const REQUEST_PARAM_KEYWORD = "keyword";
export const GET_ALL_ITEMS_BY_NAME = `${INVENTORY}/item/search`;
export const GET_ITEM_DETAILS_BY_ID = `${INVENTORY}/item`;
export const GET_DRUG_CODE_FOR_DROPDOWN = `${MAS_DRUG_MAS}/getAll2/${ACTIVE_STATUS_FOR_DROPDOWN}`;
export const REQUEST_PARAM_BALANCE_M_ID = "balanceMId";

//View And Update Opening Balance Entry

export const GET_OPENING_BALANCE_ENTRY_HEADERS = `${INVENTORY}/openingBalanceEntry/headers`;
export const GET_OPENING_BALANCE_ENTRY_DETAILS = `${INVENTORY}/openingBalanceEntry/details`;
export const UPDATE_OPENING_BALANCE_ENTRY_BY_ID = `${INVENTORY}/openingBalanceEntry/updateById`;
export const DISPENSARY_DEPARTMENT_ID = 19;

//Opening Balance Approval List

export const GET_OPENING_BALANCE_ENTRY_HEADERS_WITHOUT_PAGINATION = `${INVENTORY}/openingBalanceEntry/headers/withoutPagination`;
export const APPROVE_OPENING_BALANCE_ENTRY = `${INVENTORY}/openingBalanceEntry/approve`;

//create indent

export const GET_CURRENT_DEPARTMENT = `${INVENTORY}/currentDepartment`;
export const GET_INDENT_APPLICABLE_DEPARTEMENTS = `${INVENTORY}/indentApplicable/departments`;
export const REQUEST_PARAM_CURRENT_DEPT_ID = "currentDeptId";
export const REQUEST_PARAM_REQUESTED_DEPT_ID = "requestedDeptId";
export const GET_ROL_ITEMS = `${Store_Internal_Indent}/rol-items`;
export const SAVE_INDENT = `${INVENTORY}/indent/save`;
export const SUBMIT_INDENT = `${INVENTORY}/indent/submit`;
export const INDENT_REPORT_URL = `${ALL_REPORTS}/indentReport`;
export const REQUERST_PARAM_INDENT_M_ID = "indentMId";

//view and update indent

export const GET_INDENT_HEADERS_FOR_VIEW_UPDATE = `${INVENTORY}/indents/viewUpdate`;
export const GET_INDENT_DETAILS_FOR_VIEW_UPDATE = `${INVENTORY}/indents/viewUpdate/details`;

//Approve indent request department

export const GET_INDENT_HEADERS_FOR_APPROVAL = `${INVENTORY}/indents/approval/pending`;
export const GET_INDENT_DETAILS_FOR_APPROVAL = `${INVENTORY}/indents/viewUpdate/details`;
export const APPROVE_INDENT = `${INVENTORY}/indent/approve`;

//approve indent issue department

export const GET_INDENT_HEADERS_FOR_ISSUE_APPROVAL = `${INVENTORY}/indents/approvedForIssueDept`;
export const GET_INDENT_DETAILS_FOR_ISSUE_APPROVAL = `${INVENTORY}/indentDetailsForIssueWithAvailableStock`;
export const APPROVE_INDENT_FOR_ISSUE = `${INVENTORY}/indent/approvedByIssueDept`;

//indent issue

export const GET_INDENT_HEADERS_FOR_ISSUE = `${INVENTORY}/indents/forIssue`;
export const GET_INDENT_DETAILS_FOR_ISSUE = `${INVENTORY}/indentDetailsForIssue`;
export const GET_STOCK_BATCHES_ITEM_WISE = `${INVENTORY}/item/batches`;
export const GET_ISSUE_M_ID_FROM_INDENT_M_ID = `${INVENTORY}/indent/getIssueMId`;
export const ISSUE_REPORT_URL = `${ALL_REPORTS}/indentIssue`;
export const REQUEST_PARAM_ISSUE_M_ID = "issueMId";
export const GET_PREVIOUS_ISSUE_DETAILS = `${INVENTORY}/indents/getPrevIssueInfos`;
export const REQUEST_PARAM_ITEM_ID = "itemId";
export const ISSUE_INDENT = `${INVENTORY}/indent/issue`;

//indent receiving

export const GET_INDENT_HEADERS_FOR_RECEIVING = `${INVENTORY}/indents/forReceiving`;
export const GET_INDENT_DETAILS_FOR_RECEIVING = `${INVENTORY}/indentDetailsForReceive`;
export const SAVE_INDENT_RECEIVING = `${INVENTORY}/indent/receive`;
export const RECEIVING_REPORT_URL = `${ALL_REPORTS}/indentReceiving`;
export const RETURN_REPORT_URL = `${ALL_REPORTS}/indentReturn`;
export const REQUEST_PARAM_RECEIVED_M_ID = "receiveMId";

//Indent return

export const GET_UNVERIFIED_RETURNS_HEADER = "/inventory/getUnverifiedReturns";
export const GET_UNVERIFIED_RETURN_DETAILS = "/inventory/getUnverifiedReturnDetails";
export const VERIFY_RETURN_INDENT = "/inventory/verifyReturnIndent";

//Track Indent
export const INDENT_TRACKING = `${INVENTORY}/indent/tracking`;
export const INDENT_TRACKING_STATUS_MAP = `${INVENTORY}/indent/tracking/statusMap`;
export const INDENT_TRACKING_SEARCH = `${INVENTORY}/indent/tracking/search`;
export const INDENT_DEPARTMENT_GET_ALL = `/master/indent-department/getAll`;
export const BATCH_DETAILS = `/batch/details`;
export const INDENT_GET_RETURN_MID = `${INVENTORY}/indent/getReturnMId`;
export const REQUEST_PARAM_FROM_DEPARTMENT_ID = "fromDepartmentId";
export const REQUEST_PARAM_INDENT_NO = "indentNo";
export const GET_RECEIVE_MID_FROM_INDENT_MID = `${INVENTORY}/indent/getReceiveMId`;
export const REQUEST_PARAM_RETURN_M_ID = "returnMId";

export const CONFIGURATION = `/configuration`;

export const GET_ALL_CHILDREN_BY_PARENT_ID_END_URL = `${CONFIGURATION}/getAllChildrenByParentId`;

export const MAS_QUESTION_OPTION_VALUE = `${MASTERS}/masQuestionOptionValue`;

// Stock Status Report Endpoints
export const GET_ALL_ITEM_SECTIONS = `${MAS_ITEM_SECTION}/getAll/1`;
export const GET_ITEM_SECTIONS_BY_TYPE = `${INVENTORY}/itemSections`;
export const GET_ITEM_CLASS_BY_SECTION = `${MAS_ITEM_CLASS}/getAllBySectionId`;
export const GET_ALL_STOCKS = `${INVENTORY}/getAllStocks`;
export const STOCK_REPORT_SUMMARY_URL = `${ALL_REPORTS}/stockReportSummary`;
export const STOCK_REPORT_DETAIL_URL = `${ALL_REPORTS}/stockReportDetail`;

// Stock Status Report Request Parameters
export const REQUEST_PARAM_TYPE = "type";
export const REQUEST_PARAM_ITEM_CLASS_ID = "itemClassId";

// Package Configuration APIs
export const PACKAGE_RATE_CONFIG = `${MASTERS}/packageRateConfig`;
export const MAS_TPA = `${MASTERS}/masTpa`;
export const MAS_CORPORATE = `${MASTERS}/masCorporate`;
export const IPD_PACKAGE = `${MASTERS}/ipdPackage`;
export const MAS_INSURANCE = `${MASTERS}/masInsurance`;
export const MAS_IPD_BILLING_TYPE = `${MASTERS}/masIpdBillingType`;
export const MAS_PAYMENT_MODE = `${MASTERS}/paymentMode`;

export const INSURANCE_TPA_MAPPING = `${MASTERS}/insuranceTpaMapping`;

export const MAS_SURGERY = `${MASTERS}/masSurgery`;
export const MAS_SURGERY_TYPE = "/master/masSurgeryType";
export const MAS_SURGERY_TYPE_GET_ALL = `${MAS_SURGERY_TYPE}/getAll/1`;
export const MAS_SURGERY_BY_SURGERY_TYPE = `${MASTERS}/masSurgeryBySurgeryType`;
export const MAS_OPD_HOLIDAY = `${MASTERS}/opdHoliday`;

export const MAS_SURGERY_PRICING = `${MASTERS}/masSurgeryPricing`;
export const MAS_PROCEDURE_PRICING = `${MASTERS}/masProcedurePricing`;

export const SEARCH_PROCEDURE_SURGERY_URL = `${MASTERS}/searchProcedureAndSurgery/getAll`;
export const SEARCH_STORE_ITEMS_URL = `${MASTERS}/masStoreItem/search`;
export const GET_ITEM_DETAILS_URL = `${INVENTORY}/item`;
export const CREATE_BILLING_TEMPLATE_URL = `${MASTERS}/billingTemplate/create`;
export const UPDATE_BILLING_TEMPLATE_URL = `${MASTERS}/billingTemplate/update`;
export const UPDATE_TEMPLATE_STATUS_URL = `${MASTERS}/billingTemplate/status`;
export const SEARCH_TEMPLATES_URL = `${MASTERS}/billingTemplate/searchTemplates`;
export const GET_TEMPLATE_BY_ID_URL = `${MASTERS}/billingTemplate/getById`;

export const MAS_ITEM_FACILITY = `${MASTERS}/masItemFacility`;

export const ENT_MAS_PINNA = `${MASTERS}/entMasPinna`;

//ABHA INTEGRATION URLS
// ABDM APIs
export const ABDM_SEND_AADHAAR_OTP = `/api/v1/abdm/create/send-otp-aadhaar`;
export const LABOLATORY_MAIN_CHARGECODE_ID = 1;
export const REDIOLOGY_MAIN_CHARGECODE_ID = 2;
export const ABDM_GENERATE_CAPTCHA = `/api/v1/abdm/m2/generate-captcha`;
export const ABDM_VERIFY_HEALTH_ID = `/api/v1/abdm/m2/verify-health-id`;
export const ABDM_CONSENT_REQUEST = `/api/v1/abdm/consent/request`;
export const ABDM_CONSENT_APPROVE = `/api/v1/abdm/consent/approve`;
export const ABDM_CONSENT_DENY = `/api/v1/abdm/consent/deny`;
export const ABDM_CONSENT_REVOKE = `/api/v1/abdm/consent/revoke`;
export const ABDM_CONSENT_DETAIL = `/api/v1/abdm/consent`;
export const ABDM_CONSENT_LIST = `/api/v1/abdm/consent/patient`;


//psy
export const QUESTION_WISE_ANSWER_VALUE = `/opd/getQuestionWiseAnswerValue`;


// ABDM Milestone 2 APIs
export const ABDM_M2_DISCOVER_PATIENTS = `/api/v1/abdm/m2/link/discover-records`;
export const ABDM_M2_LINK_INITIATE = `/api/v1/abdm/m2/link/initiate`;
export const ABDM_M2_LINK_VERIFY = `/api/v1/abdm/m2/link/verify`;
export const ABDM_M2_CONSENT_REQUEST = `/api/v1/abdm/m2/consent/request`;
export const ABDM_M2_CONSENT_LIST = `/api/v1/abdm/m2/consent/list`;
export const ABDM_M2_CONSENT_STATUS = `/api/v1/abdm/m2/consent/status`;
export const ABDM_M2_FETCH_RECORDS = `/api/v1/abdm/m2/consent/fetch-records`;


export const MAS_MEDICAL_ADVICE = `${MASTERS}/masOpdMedicalAdvise`;

export const IPD_PATIENT_WAITING_LIST = `/ipd/pendingAdmissionList`;
export const ACTIVE_ADMISSION_AND_DISCHARGE_ADMISSION_LIST = `/ipd/activeAdmissionAndDischargeAdmissionList`;
export const GET_WARD_WISE_INPATIENT = `/ipd/getWardWiseInpatient`;
export const GET_WARD_BY_CATEGORY = `/ipd/getWardDetailsByCategory`;
export const GET_ROOM_BY_WARD = `/ipd/getRoomDetailsByWard`;
export const GET_BED_BY_ROOM = '/ipd/getBedDetailsByRoom';
export const GET_BED_DETAILS_BY_WARD = `/ipd/getBedDetailsByWard`;
export const GET_ADMISSION_DETAILS_BY_INPATIENT = '/ipd/getAdmissionDetailsByInpatient';
export const VIEW_ADMISSION_DOCUMENT = '/ipd/viewAdmissionDocument';
export const SAVE_IPD_PATIENT_DETAILS = '/ipd/saveAdmissionDetails';
export const SAVE_IPD_INVESTIGATION_ORDER = '/ipd/saveInpatientBookingInvestigation';
export const GET_WARD_BY_DEPARTMENT = `/ipd/getWardDetailsByDepartment`;
export const GET_WARD_WISE_DETAILS = `/ipd/getNursingDashboardByWard`;
export const UPDATE_ADMISSION_INTERNAL_STATUS = `/ipd/updateAdmissionInternalStatus`;
export const SAVE_NURSING_MEDICAL_ASSESSMENT = `/ipd/saveNursingMedicalAssessment`;
export const SAVE_VITALS_DETAILS = `/ipd/saveVitalsDetails`;
export const SAVE_INTAKE_OUTPUT_DETAILS = `/ipd/saveIntakeOutputDetails`;
export const GET_VITALS_DETAILS_BY_INPATIENT_ID = `/ipd/getVitalsDetailsByInpatientId`;
export const GET_INTAKE_OUTPUT_DETAILS = `/ipd/getIntakeOutputDetails`;
export const SAVE_DAILY_CASE_SHEET_ENTRY = `/ipd/saveDailyCaseSheetEntry`;
export const GET_DAILY_CASE_SHEET_ENTRY = `/ipd/getDailyCaseSheetEntry`;
export const SAVE_BED_TRANSFER_REQUEST = '/ipd/saveBedTransferRequest';
export const WARD_PENDING_TRANSFER_REQUEST_LIST = '/ipd/wardPendingToTransferRequestList';
export const UPDATE_TRANSFER_REQUEST_STATUS = '/ipd/wardPendingToTransferRequestStatusCompleteAndReject';
export const WARD_TRANSFER_LIST = '/ipd/wardTransferList';
export const GET_NURSING_MEDICAL_ASSESSMENT = `/ipd/getNursingMedicalAssessment`;
export const SAVE_IP_DIAGNOSIS_ENTRY = '/ipd/saveIpDiagnosisEntry';
export const GET_IP_DIAGNOSIS_ENTRY = '/ipd/getIpDiagnosisEntry';
export const GET_PROCEDURE_BY_INPATIENT_ID = '/ipd/getProcedureByInpatientId';
export const SAVE_INPATIENT_PROCEDURE = '/ipd/saveInpatientProcedure';
export const ACTIVE_DIET_BY_INPATIENT = '/ipd/activeDietByInpatient';
export const GET_PREVIOUS_DIET_ORDER_HISTORY = '/ipd/getPreviousDietOrderHistory';
export const SAVE_DIET_ORDER_BY_INPATIENT = '/ipd/saveDietOrderByInpatient';
export const SAVE_CURRENT_ACTIVE_DIET_SCHEDULE = '/ipd/saveCurrentActiveDietSchedule';
export const MAS_PROCEDURES_GET_ALL = '/master/masProcedures/getAll';
export const MAS_PROCEDURES_GET_ALL_WRT_DEPARTMENT = '/master/masProcedures';
export const GET_DISCHARGE_SUMMARY_REPORT_URL = `${ALL_REPORTS}/dischageSummary`;
export const IP_VITALS_REPORT_URL = `${ALL_REPORTS}/ipVitalsReport`;
export const IP_INVESTIGATION_REPORT_URL = `${ALL_REPORTS}/ipInvestigationReport`;
export const IP_DAILY_CASE_SHEET_REPORT_URL = `${ALL_REPORTS}/ipDailyCaseSheet`;
export const IP_INITIAL_ASSESSMENT_REPORT_URL = `${ALL_REPORTS}/ipIntialAssessment`;


export const IPD_INTERNAL_STATUS_NRW = 1;
export const IPD_INTERNAL_STATUS_RWD = 2;
export const IPD_INTERNAL_STATUS_IWD = 3;
export const IPD_INTERNAL_STATUS_TRP = 4;
export const IPD_INTERNAL_STATUS_IOT = 5;
export const IPD_INTERNAL_STATUS_ILR = 6;
export const IPD_INTERNAL_STATUS_RFD = 7;
export const IPD_INTERNAL_STATUS_DIP = 8;


export const SAVE_DISCHARGE_SUMMARY = '/ipd/saveDischargeSummary';
export const GET_DISCHARGE_SUMMARY = '/ipd/getDischargeSummary';

export const GET_PAYMENT_STATUS = '/ipd/getPaymentStatus';
export const GET_IPD_ADVANCE_COLLECTION = '/ipd/getIpdAdvanceCollection';
export const GET_PREVIOUS_PAYMENT_HISTORY = '/ipd/previousPaymentHistory';
export const GET_PENDING_TRACKING_IPD_BILL_LIST = '/ipd/getPendingTrackingIPDBillList';
export const SAVE_IPD_ADVANCE_COLLECTION = '/ipd/saveAdvanceCollection';
export const GET_MEDICATION_TREATMENT_BY_INPATIENT_ID = '/ipd/getMedicationTreatmentByInpatientId';
export const SAVE_IPD_MEDICATION_TREATMENT = '/ipd/saveMedicationTreatment';
export const STOP_IPD_MEDICATION_TREATMENT = '/ipd/stopMedicationTreatment';
export const GET_MAR_MEDICINE_LIST = '/ipd/getMarMedicineList';
export const GET_MAR_ADMINISTRATION_LOG = '/ipd/getMarAdministrationLog';
export const SAVE_MAR_DETAILS = '/ipd/saveMarDetails';
export const SAVE_PROCEDURE_CONSUMABLE_TEMPLATE = '/ipd/saveProcedureConsumableTemplate';
export const GET_PROCEDURE_CONSUMABLE_TEMPLATE = '/ipd/getProcedureConsumableTemplate';
export const GET_PROCEDURE_CONSUMABLE_TEMPLATE_DETAILS = '/ipd/getProcedureConsumableTemplateDetails';
export const GET_ITEM_BATCHES = '/inventory/item/batches';
export const SAVE_NURSING_CARE_PROCEDURE = '/ipd/saveNursingCareProcedure';
export const GET_NURSING_CARE_PROCEDURE = '/ipd/getNursingCareProcedure';
export const SAVE_ADVERSE_REACTION = '/ipd/saveAdverseReaction';
export const GET_ADVERSE_REACTION_DETAILS = '/ipd/getAdverseReactionDetails';

export const GET_PENDING_PRESCRIPTION_HEADERS = "/dispensary/pendingPrescriptionHeaders";
export const GET_PRESCRIPTION_DETAILS = "/dispensary/pendingPrescriptionDetails";
export const APPROVE_PRESCRIPTION_URL = "/dispensary/approvePrescription";
export const GET_ITEM_BATCHES_EXCEPT_STOCK = "/inventory/item/batchesExceptGivenStock";
export const IP_SUMMARY_BILL_REPORT_API = `${ALL_REPORTS}/ipSummaryBill`;
export const IP_DETAILED_BILL_REPORT_API = `${ALL_REPORTS}/ipDetailedBill`;
export const ADVANCE_RECEIPT_REPORT_API = `${ALL_REPORTS}/advanceReceipt`;

export const MAS_SURGERY_GET_BY_LEVEL = `${MASTERS}/masSurgery/getBySurgeryLevel`;
export const GET_CURRENT_ACTIVE_DIET_SCHEDULE = "/ipd/getCurrentActiveDietSchedule";
export const SAVE_SHIFT_HANDOVER = '/ipd/saveShiftHandover';
export const GET_SHIFT_HANDOVER = '/ipd/getShiftHandover';
export const ACTIVE_ADMISSION_LIST_OT = '/otController/activeAdmissionList';
export const INPATIENT_SURGERIES_OT = '/otController/inpatient';
export const PATIENT_CONSENT_OT = '/otController/patientConsent';
export const SAVE_PATIENT_CONSENT_OT = '/otController/patientConsent';

export const MAS_TOOTH_BY_TYPE = `${MASTERS}/masToothByToothType`;
export const GET_PROCEDURE_WORKLIST = `/procedure/getProcedureWorkList`;

export const RAZORPAY_CREATE_ORDER = "/api/payments/create-order";
export const RAZORPAY_VERIFY = "/api/payments/verify";
export const RAZORPAY_REFUND = "/api/payments/refund";

export const SMS = "/sms";
export const VERIFY_CANCELLATION_OTP = `${SMS}/verify-otp`;
export const SEND_CANCELLATION_OTP = `${SMS}/send-cancellation-otp`;


export const RESULT_FLAG_DROPDOWN_END_URL = "/master/result-flag/all"
export const DETECT_RESULT_FLAG_END_URL = "/lab/detect-flag"
export const REQUEST_PARAM_RESULT = "result"
export const REQUEST_PARAM_NORMAL_RANGE = "normalRange"
export const RESULT_FLAG_DETECT_DEBOUNCE_MS = 600

export const DOCTOR_SUMMARY = "/doctor/summary";
export const PATIENT_VISIT_QUEUE = "/visit/queue";

export const LABORATORY_TEMPLATE_TYPE = 'L';
export const RADIOLOGY_TEMPLATE_TYPE = 'R';

export const DENTAL_PREVIOUS_DETAILS = "/opd/dental/previous-details";
export const DENTAL_PROCEDURE_HISTORY = "/opd/dental/procedure-history";
export const DENTAL_SESSION_HISTORY = "/opd/dental/session-history";

export const BLOOD_INVENTORY_STOCK_SUMMARY_REPORT_URL = `${API_HOST}/report/bloodInventoryStockSummary`;
export const BLOOD_INVENTORY_STOCK_DETAIL_REPORT_URL = `${API_HOST}/report/bloodInventoryStockDetail`;
export const COMPONENT_WISE_STOCK_REPORT_URL = `${API_HOST}/report/componentWiseStockReport`;
export const USAGE_BY_WARD_OT_REPORT_URL = `${API_HOST}/report/bloodWardOT`;
export const BLOOD_GROUPS_API = "/master/blood-group/getAll/1";
export const BLOOD_COMPONENTS_API = "/master/masBloodComponent/getAll/1";
export const INVENTORY_STATUS_API = "/master/masBloodInventoryStatus/getAll/1";
export const COMPONENT_EXPIRY_API = "/bloodBank/component-expiry";

export const WARDS_API = "/master/masWard/getAll/1";
export const OT_USAGE_API = "/bloodBank/ot-usage";
export const DONOR_DEFERRAL_API = "/bloodBank/donor-deferral";

export const BLOOD_DONOR_DEFERRAL_REPORT_URL = `${API_HOST}/report/bloodDonorDeferral`;
export const BLOOD_USAGE_BY_WARD_OT_REPORT_URL = `${API_HOST}/report/bloodWardOT`;
export const BLOOD_COMPONENT_EXPIRY_REPORT_URL = `${API_HOST}/report/bloodComponentExpiry`;


export const DISCARD_REASONS_API = "/master/discard-reason/getAll/1";
export const STOCK_DETAIL_API = "/bloodBank/stocks";
export const BLOOD_COMPONENT_DISCARD_API = "/bloodBank/discard";

export const EXPIRED_REASON_CODE = "EXPIRED";
export const OTHER_REASON_CODE = "OTHER";

export const OPD_SOURCE_TYPE = "OPD";





