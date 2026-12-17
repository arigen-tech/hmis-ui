import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle';
import React, { Suspense } from 'react';
import { Route, BrowserRouter as Router, Routes } from 'react-router-dom';
import { MenuProvider } from './context/MenuContext';
import ProtectedRoute from './service/ProtectedRoute';
import Approveemployee from './Views/Admin/ApproveEmployee';
import OpeningBalanceApprovalList from './Views/Dispensary/OpeningBalanceApproval';
import OpeningBalanceEntry from './Views/Dispensary/OpeningBalanceEntry';
import OpeningBalanceRegister from './Views/Dispensary/OpeningBalanceRegister';
import PhysicalStockAdjustment from './Views/Dispensary/PhysicalStockAdjustment';
import PhysicalStockAdjustmentApproval from './Views/Dispensary/PhysicalStockApproval';
import PhysicalStockTakingRegister from './Views/Dispensary/PhysicalStockRegister';
import PhysicalStockAdjustmentViewUpdate from './Views/Dispensary/PhysicalStockViewAndUpdate';
import StockStatusReport from './Views/Dispensary/StockStatusReport';
import UpdateUnitRate from './Views/Dispensary/UpdateUnitRate';
import ViewAndUpdate from './Views/Dispensary/ViewAndUpdate';
import LabBillingDetails from './Views/Laboratory/LabBillingDetails';
import Labregistration from './Views/Laboratory/LabRegistration';
import Mainchargecode from './Views/Laboratory/Mainchargecode';
import OPDBillingDetails from './Views/Laboratory/OPDBillingDetails';
import PendingForBilling from './Views/Laboratory/PendingForBilling';
import PendingForResultEntry from './Views/Laboratory/PendingForResultEntry';
import PendingForSampleCollection from './Views/Laboratory/PendingForSampleCollect';
import PendingSampleCollection from './Views/Laboratory/PendingForSampleCollection';
import ResultValidation from './Views/Laboratory/ResultValidation';
import SampleCollectionMaster from './Views/Laboratory/SampleCollectionMaster';
import SampleValidation from './Views/Laboratory/SampleValidation';
import Subchargecode from './Views/Laboratory/Subchargecode';
import UOMMaster from './Views/Laboratory/UOMMaster';
import UpdateLabRegistration from './Views/Laboratory/UpdateLabRegistration';
import UpdateResultValidation from './Views/Laboratory/UpdateResultValidation';
import BedManagement from './Views/Masters/BedManagementMaster';
import BedStatusMaster from './Views/Masters/BedStatusMaster';
import BedTypeMaster from './Views/Masters/BedTypeMaster';
import Bloodmaster from './Views/Masters/BloodMaster';
import CareLevelMaster from './Views/Masters/CareLevelMaster';
import Countrymaster from './Views/Masters/CountryMaster';
import Createusermaster from './Views/Masters/CreateUserMaster';
import Departmentmaster from './Views/Masters/DepartmentMaster';
import Departmenttype from './Views/Masters/DepartmentType';
import Districtmaster from './Views/Masters/DistrictMaster';
import Frequencymaster from './Views/Masters/Frequencymaster';
import Gendermaster from './Views/Masters/Gendermaster';
import Hospitalmaster from './Views/Masters/HospitalMaster';
import HSNMaster from './Views/Masters/HSNMaster';
import Identificationmaster from './Views/Masters/identificationMaster';
import InvestigationCategoryMaster from './Views/Masters/InvestigationCategoryMaster';
import InvestigationMaster from './Views/Masters/InvestigationMaster';
import InvestigationMasterResult from './Views/Masters/InvestigationMaster/investigationMasterResult';
import InvestigationMethodology from './Views/Masters/InvestigationMethodologyMaster';
import InvestigationPricingMaster from './Views/Masters/InvestigationPricing';
import Maritalstatus from './Views/Masters/MaritalStatusMaster';
import OpdMaster from './Views/Masters/OpdMaster';
import OPDServiceMaster from './Views/Masters/OpdService';
import PackageInvestigationMaster from './Views/Masters/PackageInvestigationMaster';
import PackageMaster from './Views/Masters/PackageMaster';
import PatientwiseBilldatails from './Views/Masters/PatientwiseBilldatails';
import RCMC from './Views/Masters/RCMC';
import Relationmaster from './Views/Masters/Relationmaster';
import Religionmaster from './Views/Masters/ReligionMaster';
import RoomCategoryMaster from './Views/Masters/RoomCategoryMaster';
import RoomMasterScreen from './Views/Masters/RoomMasterScreen';
import SampleMaster from './Views/Masters/SampleMaster';
import ServiceCategoryMaster from './Views/Masters/ServiceCategory';
import Statemaster from './Views/Masters/StateMaster';
import Treatmentadvicemaster from './Views/Masters/TreatmentAdviceMaster';
import MedicalAdviceMaster from './Views/Masters/MedicalAdviceMaster';
import Userdepartment from './Views/Masters/UserDepartment';
import WardCategoryMaster from './Views/Masters/WardCategoryMaster';
import WardManagementMaster from './Views/Masters/WardManagementMaster';
import GeneralMedicineWaitingList from './Views/OPD/GeneralMedicineWaitingList';
import PatientWaitingList from './Views/OPD/GeneralMedicineWaitingList/DisplayTokenPatient';
import OpdPreconsultation from './Views/OPD/OpdPreconsultation';
import OpdRRecallPatient from './Views/OPD/OpdRecallPatient';
// import OpdWaitingList from './Views/OPD/OpdWaitingList';
import LabPaymentSuccess from './Views/Payment/LabPaymentSuccess';
import OpdPaymentSuccess from './Views/Payment/OpdPaymentSuccess';
import RadiologyPaymentSuccess from './Views/Payment/RadiologyPaymentSuccess';
import PaymentPage from './Views/Payment/payment';
import UpdatePatientRegistration from './Views/Reception/updatePatientRegistration';
import DrugExpiry from './Views/Stores/DrugExpiryReport';
import Drugmaster from './Views/Stores/DrugMaster';
import Itemcategory from './Views/Stores/ItemCategory';
import Itemclass from './Views/Stores/ItemClass';
import ItemSection from './Views/Stores/ItemSection';
import Itemtype from './Views/Stores/ItemType';
import Itemunit from './Views/Stores/ItemUnit';
import Addformreports from './Views/Usermanagement/AddFormReports';
import Assignapplication from './Views/Usermanagement/AssignApplicationToTemplate';
import Manageuserapplication from './Views/Usermanagement/Manageuserapplicaton';
import Rolemaster from './Views/Usermanagement/RoleMaster';
import Rolesrights from './Views/Usermanagement/RolesRights';
import Templatemaster from './Views/Usermanagement/TemplateMaster';
import IndentCreation from './Views/WardPharmacy/CreateIndent';
import IndentApproval from './Views/WardPharmacy/IndentApproval';
import IndentIssue from './Views/WardPharmacy/IndentIssue';
import MedicineIssueRegister from './Views/WardPharmacy/IndentIssueReport';
import IssueReferenceReport from './Views/WardPharmacy/IssueRefReport';
import PendingIndent from './Views/WardPharmacy/PendingIndent';
import TrackIndent from './Views/WardPharmacy/TrackIndent';
import ViewUpdateIndent from './Views/WardPharmacy/View Update Indent';
import BloodComponentMaster from './Views/Masters/BloodComponentMaster';
import FamilyHistoryMaster from './Views/Masters/FamilyHistoryMaster';
import PatientAdmission from './Views/Masters/PatientAdmission';
import ProcedureMaster from './Views/Masters/ProcedureMaster';
import ProcedureTypeMaster from './Views/Masters/ProcedureTypeMaster';
import MealTypeMaster from './Views/Masters/MealTypeMaster';
import DietTypeMaster from './Views/Masters/DietTypeMaster';
import DietPreferenceMaster from './Views/Masters/DietPreferenceMaster';
import DietScheduleMaster from './Views/Masters/DietScheduleMaster';
import ItemReceivingMainScreen from './Views/WardPharmacy/ItemReceivingMainScreen';
import AdmissionStatusMaster from './Views/Masters/AdmissionStatusMaster';
import IntakeItemMaster from './Views/Masters/IntakeItemMaster';
import PatientacuityMaster from './Views/Masters/PatientacuityMaster';
import OutputTypeMaster from './Views/Masters/OutputTypeMaster';
import IntakeTypeMaster from './Views/Masters/IntakeTypeMaster';
import InpatientMaster from './Views/Masters/InpatientMaster';
import SpecialityMaster from './Views/Masters/SpecialityMaster';
import ViewDownwload from './Views/Laboratory/ViewDownload';
import ViewDownloadReport from './Views/WardPharmacy/ViewDownLoadReport';
import ItemIssueRegister from './Views/WardPharmacy/IndentIssueReport';
import BillingPolicyMaster from './Views/Masters/BillingPolicyMaster';
import DesignationMaster from './Views/Masters/DesignationMaster';
import OPDQuestionnaireMaster from './Views/Masters/OPDQuestionnaireMaster';
import OptionValueMaster from './Views/Masters/OptionValueMaster';
import QuestionHeadingMaster from './Views/Masters/QuestionHeadingMaster';
import ToothConditionMaster from './Views/Masters/ToothConditionMaster';
import SpectacleUseMaster from './Views/Masters/SpectacleUseMaster';
import EyeWearUseMaster from './Views/Masters/EyeWearUseMaster';
import BookedStatusMaster from './Views/Masters/BookedStatusMaster';
import OpthColorVisionMaster from './Views/Masters/OpthColorVisionMaster';
import OpthDistanceVisionMaster from './Views/Masters/OpthDistanceVisionMaster';
import OpthNearVisionMaster from './Views/Masters/OpthNearVisionMaster';
import PatientPreparationMaster from './Views/Masters/PatientPreparationMaster';
import LabResultAmendment from './Views/Masters/LabResultAmendment';
import ObConceptionMaster from './Views/Masters/ObConceptionMaster';
import ObConsanguinityMaster from './Views/Masters/ObConsanguinityMaster';
import PresentationMaster from './Views/Masters/PresentationMaster';
import TrimesterMaster from './Views/Masters/TrimesterMaster';
import CervixPosition from './Views/Masters/CervixPosition';
import PelvisType from './Views/Masters/PelvisType';
import StationPresentingMaster from './Views/Masters/StationPresentingMaster';
import SterilisationMaster from './Views/Masters/SterilisationMaster';
import SmearResultMaster from './Views/Masters/SmearResultMaster';
import MenstrualFlowMaster from './Views/Masters/MenstrualFlowMaster';
import MenstrualPatternMaster from './Views/Masters/MenstrualPatternMaster';
import MenarcheMaster from './Views/Masters/MenarcheMaster';
import ItemFacility from './Views/Masters/ItemFacility';
import LabReports from './Views/Laboratory/LabReports/LabReportMain';
import InvestigationRegister from './Views/Laboratory/LabReports/InvestigationRegister';
import TATReport from './Views/Laboratory/LabReports/TatReport';
import ResultAmendmentReport from './Views/Laboratory/LabReports/ResultAmendmentReport';
import EntMasTonsilGradeMaster from './Views/Masters/EntMasTonsilGrade';
import ReceivingReport from './Views/WardPharmacy/IndentReports/ReceivingReport';
import ReturnRegister from './Views/WardPharmacy/IndentReports/ReturnReport';
import BookingAppointmentHistory from './Views/Reception/BookingAppointmentHistory';
import OrderTrackingReport from './Views/Laboratory/LabReports/OrderTrackingReport';
import PendingInvestigationsReport from './Views/Laboratory/LabReports/PendingInvestigationReport';
import SampleRejectionReport from './Views/Laboratory/LabReports/SampleRejectionReport';
import RadiologyInvestigationMaster from './Views/Radiology/InvestigationMaster';
import MembraneStatusMaster from './Views/Masters/MembraneMaster';
import LensTypeMaster from './Views/Masters/LensTypeMaster';
import OpthMasSpectacleUse from './Views/Masters/MasSpectacleMaster';
import ImmunisationStatus from './Views/Masters/ImmunisationStatusMaster';
import LiquorMaster from './Views/Masters/LiquorMaster';
import CervixConsistencyMaster from './Views/Masters/CervixConsistencyMaster';
import EarTmStatusMaster from './Views/Masters/EarTmStatusMaster';
import EarCanalMaster from './Views/Masters/EarCanalMaster';
import EarRinneMaster from './Views/Masters/EarRinneMaster';
import EarWeberMaster from './Views/Masters/EarWeberMaster';
import EntMasSeptum from './Views/Masters/EntMasSeptum';
import EntMasMucosaMaster from './Views/Masters/EntMasMucosaMaster';
import NonDrugMaster from './Views/Stores/NondrugMaster';
import PatientListForAdmission from './Views/IPD/PatientListForAdmission';
import InpatientAdmission from './Views/IPD/InpatientAdmission';
import ActiveAdmissionList from './Views/IPD/ActiveAdmission';

import ItemStockLedgerReport from './Views/Stores/StockLedgerReport';
import BagTypeMaster from './Views/Masters/BagTypeMaster';
import BloodCollectionTypeMaster from './Views/Masters/BloodCollectionTypeMater';
import BloodDonationStatusMaster from './Views/Masters/BloodDonationStatusMaster';
import AppointmentSummaryReport from './Views/Reception/AppointmentSummaryReport';
import DailyCancellationReport from './Views/Reception/DailyCancellationReport';
import CommonStatusMaster from './Views/Masters/CommonStatusMaster';
import BloodDonationHDR from './Views/Masters/BloodDonationHDR';
import BloodInventoryStatus from './Views/Masters/BloodInventoryStatus';
import BloodTestMaster from './Views/Masters/BloodTestMaster';
import BloodDonationType from './Views/Masters/BloodDonationType';
import BloodCompatibilityMaster from './Views/Masters/BloodCompatibilityMaster';
import CrossMatchType from './Views/Masters/CrossMatchType';
import XRAYInvestigation from './Views/Radiology/XRAYInvestigation';
import WardManagement from './Views/IPD/WardManagement';
import PatientRegistrationRadiologyBooking from './Views/Radiology/ PatientRegistrationRadiologyBooking';
import RadiologyBookingRegisteredPatient from './Views/Radiology/Follow-up Radiology Booking-';
import DonorInformation from './Views/BloodBank/DonorRegistration';
import DonorRegistration from './Views/BloodBank/DonorRegistration';
import DonorRegistrationViewUpdate from './Views/BloodBank/DonorViewUpdate';
import USGInvestigation from './Views/Radiology/USGInvestigation';
import MRIInvestigation from './Views/Radiology/MRIInvestigation';
import CTInvestigation from './Views/Radiology/CTInvestigation';
import PETInvestigation from './Views/Radiology/PETInvestigation';
import PendingBloodCollection from './Views/BloodBank/PendingForBloodCollection';
import PendingForMandatoryTestingList from './Views/BloodBank/PendingForMandatoryTestingList';
import PendingComponentGeneration from './Views/BloodBank/PendingComponentGeneration';
import BloodUnitStatus from './Views/Masters/BloodUnitStatus';
import RadiologyPACSStudyList from './Views/Radiology/RadiologyPACSStudyList';
import RadiologyTemplateMaster from './Views/Radiology/RadiologyTemplateMaster';
import LaboratoryTemplateMaster from './Views/Laboratory/LaboratoryTemplateMaster';
import PendignListRadiologyReport from './Views/Radiology/PendingListRadiologyReport';
import DetailedRadiologyReportPage from './Views/Radiology/DetailedReportPage';
import BloodFailureReasonMaster from './Views/Masters/BloodFailureReasonMaster';
import OPDReports from './Views/OPD/OpdReports';
import PendingForRadiologyBilling from './Views/Laboratory/PendingForRadiologyBilling';
import RequestForBlood from './Views/BloodBank/RequestForBlood';
import PendingBloodRequests from './Views/BloodBank/PendingBloodRequests';
import BloodRequestTracking from './Views/BloodBank/BloodRequestTracking';
import OPDRegister from './Views/OPD/OpdRegister';
import PendingForCrossMatch from './Views/BloodBank/PendingForCrossMatch';
import BloodComponentDiscard from './Views/BloodBank/BloodComponentDiscard';
import PendingForIssue from './Views/BloodBank/PendingForIssue';
import BloodInventoryStockReport from './Views/BloodBank/BloodInventoryReport';
import ComponentWiseStockReport from './Views/BloodBank/ComponentWiseStockReport';
import ComponentExpiryReport from './Views/BloodBank/ComponentExpiryReport';
import DiscardAnalysisReport from './Views/BloodBank/DiscardAnalysisReport';
import DonorDeferralHistoryReport from './Views/BloodBank/DonorDeferralHistoryReport';
import UsageByWardOTReport from './Views/BloodBank/UsageByWardOTReport';
import PrintBarcode from './Views/Laboratory/PrintBarcode';
import BloodBankStockAndAvailability from './Views/BloodBank/BloodBankStockAndAvailability';
import OPDBillingRegister from './Views/Laboratory/OPDBillingRegister';
import LabBillingRegister from './Views/Laboratory/LabBillingRegister';
import RadiologyBillingRegister from './Views/Laboratory/RadiologyBillingRegister';
import CollectionReportServiceCategory from './Views/Laboratory/CollectionReportServiceCategory';
import CashierWiseCollectionReport from './Views/Laboratory/CashierWiseCollectionReport';

import InsuranceMaster from './Views/Masters/InsuranceMaster';
import TPAMaster from './Views/Masters/TPAMaster';
import IPDPackageMaster from './Views/Masters/IPDPackageMaster';
import CorporateMaster from './Views/Masters/CorporateMaster';
import IPDConsultationTariff from './Views/Masters/IPDConsultationTariff';
import PackageConfiguration from './Views/Masters/PackageConfiguration';
import InsuranceTPAMapping from './Views/Masters/InsuranceTPAMapping';
import OPDHolidayMaster from './Views/Masters/OPDHolidayMaster';
import ProcedurePricing from './Views/Masters/ProcedurePricing';
import SurgeryMaster from './Views/Masters/SurgeryMaster';
import SurgeryPricing from './Views/Masters/SurgeryPricing';
import BillingTemplate from './Views/Masters/BillingTemplate';
import OpdVision from './Views/OPD/OpdVision';
import OBGDetails from './Views/OPD/OBGDetails';
import EarExamination from './Views/OPD/EarExamination';
// import GynaMaster from './Views/OPD/GynaMaster';
import { GET_ALL_ITEMS_BY_NAME } from './config/apiConfig';
import PrescriptionList from './Views/Dispensary/PendingPrescription';
import PatientSearchForAdmission from './Views/IPD/PatientSearchForAdmission';
import IPDTransferReason from './Views/Masters/IPDTransferReason';
import IPDServiceSubcategory from './Views/Masters/IPDServiceSubcategory';
import IPDServiceCategory from './Views/Masters/IPDServiceCategory';
import PatientDischargeCondition from './Views/Masters/PatientDischargeCondition';
import PatientDischargeReason from './Views/Masters/PatientDischargeReason';
import BillingRefundDetails from './Views/Laboratory/BillingRefundDetails';
import CreatePreauthRequest from './Views/IPD/TPA/PreAuthRequest';
import PreAuthViewAndUpdate from './Views/IPD/TPA/PreAuthViewAndUpdate';
import InsuranceResponse from './Views/IPD/TPA/InsuranceResponse';
import PatientBillSettlement from './Views/IPD/TPA/PatientBillSettlement';
import CreateClaimRequest from './Views/IPD/TPA/CreateClaimRequest';
import PendingIpdBillList from './Views/IPD/TPA/PendingIpdBillList';
import DieticianDashboard from './Views/IPD/Dietician/DieticianDashboard';
import IPDAdvanceCollection from './Views/Laboratory/IPDAdvanceCollection';
// import RoomTariffMaster from './Views/Masters/RoomTariffMaster';
import NonConsumableMaster from './Views/Masters/NonMedicalConsumable';
import IPDDischargeRecords from './Views/IPD/Reports/IPDDischargeDocuments';
import SurgeryTypeMaster from './Views/Masters/SurgeryTypeMaster';
import AddPrescription from './Views/Dispensary/AddPrescription';
import ViewDownloadWithUnlimitedButtons from './Components/ViewDownloadWithUnlimitedButtons';
import ViewDownloadReportWithAbhaLink from './Components/ViewDownloadReportWithAbhaLink';




import OperationTheatre from './Views/Masters/OperationTheatreMaster';
import OTDaysAllocation from './Views/Masters/OTDaysAllocation';
import DepartmentIndentReturn from './Views/WardPharmacy/DepartmentIndentReturn';
import OTScheduleChangeReasonMaster from './Views/Masters/OTScheduleChangeReasonMaster';
import OTChecklistMaster from './Views/Masters/OTChecklistMaster';
import OTTeamRoleMaster from './Views/Masters/OTTeamRoleMaster';
import OTPriorityMaster from './Views/Masters/OTPriorityMaster';
import OTComplicationMaster from './Views/Masters/OTComplicationMaster';
import AnaesthesiaTypeMaster from './Views/Masters/AnaesthesiaTypeMaster';
import AnaesthesiaInstructionMaster from './Views/Masters/AnaesthesiaInstructionMaster';
import BrandMaster from './Views/Masters/BrandMaster';
import ManufacturerMaster from './Views/Masters/ManufacturerMaster';
import ProcedureWorklist from './Views/ProcedureManagement/ProcedureWorklist';
import OTRequestFromIPD from './Views/OperationTheatre/OTRequestForIPD';
import OTDashboard from './Views/OPD/GeneralMedicineWaitingList/OTDashboard';
import PendingOTReview from './Views/OperationTheatre/PendingOTReview';
import OTBookingHistory from './Views/OperationTheatre/OTBookingHistory';
import OTPatientReceiptPending from './Views/OperationTheatre/OTPatientReceiptPending';
import OTBookingStatusMaster from './Views/Masters/OTBookingStatusMaster';
import OTPreOperativeChecklist from './Views/OperationTheatre/OTPreOperativeChecklist';
import NISRegister from './Views/Dispensary/NISRegister';
import PACClearance from './Views/OperationTheatre/PACClearance';
import OpdPatientQueue from './Views/OPD/OpdPatientQueue';
// import TemplateResultEditor from './Views/Laboratory/TemplateResultEditor';
import OTSurgeryExecution from './Views/OperationTheatre/OTSurgeryExecution';
import PatientConsent from './Views/OperationTheatre/PatientConsent';
import PostOperativeRecovery from './Views/OperationTheatre/PostOperativeRecovery';
import SurgeryHistory from './Views/OperationTheatre/SurgeryHistory';
const PageNotFound = React.lazy(() => import('./Components/PageNotFound/PageNotFound'));




const Layout = React.lazy(() => import('./Views/layout/index'));
const Dashboard = React.lazy(() => import('./Views/Dashboard/index'));
const Login = React.lazy(() => import('./Views/Login/index'));
const AddDoctor = React.lazy(() => import('./Views/Doctors/AddDoctor/index'));
const ApointmentSetup = React.lazy(() => import('./Views/Admin/Apointment/ApointmentSetup'));
const DoctorRoaster = React.lazy(() => import('./Views/Admin/Apointment/DoctorRoaster'));
const PatientRegistration = React.lazy(() => import('./Views/Reception/PatientRegistration'));
const RegisterEmployee = React.lazy(() => import('./Views/Admin/Employee/EmployeeRegistrartion'));
const ViewSearchEmployee = React.lazy(() => import('./Views/Admin/Employee/ViewSearchEmployee'));
const AbdmMilestone2 = React.lazy(() => import('./Views/Reception/AbdmMilestone2'));




function App() {
  return (
    <MenuProvider>
      <Router>
        <Suspense>
          <Routes>
            {/* Public Route */}
            <Route path="/" element={<Login />} />
            <Route path="investigation-multiple-results" element={<InvestigationMasterResult />} />
            <Route path="payment" element={<PaymentPage />} />
            <Route path="lab_payment_success" element={<LabPaymentSuccess />} />
            <Route path="opd_payment_success" element={<OpdPaymentSuccess />} />
            <Route path="radiology_payment_success" element={<RadiologyPaymentSuccess  />} />
            <Route path="ViewDownwload" element={<ViewDownwload />} />
            <Route path="ViewDownloadReport" element={<ViewDownloadReport />} />
            <Route path="ViewDownloadReportWithAbhaLink" element={<ViewDownloadReportWithAbhaLink  />} />
            <Route path="ViewDownloadReportWithDynamicButton" element={<ViewDownloadWithUnlimitedButtons />} />
            {/* <Route path="templateResultEditor" element={<TemplateResultEditor />} /> */}


            <Route path="/DetailedRadiologyReportPage" element={<DetailedRadiologyReportPage/>} />


            {/* Protected Routes */}
            <Route element={<ProtectedRoute />}>
              <Route path="/" element={<Layout />}>
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="AddDoctor" element={<AddDoctor />} />
                <Route path="Gendermaster" element={<Gendermaster />} />
                <Route path="Relationmaster" element={<Relationmaster />} />
                <Route path="Bloodmaster" element={<Bloodmaster />} />
                <Route path="maritalstatusmaster" element={<Maritalstatus />} />
                <Route path="manageuserapplication" element={<Manageuserapplication />} />
                <Route path="addformreports" element={<Addformreports />} />
                <Route path="templatemaster" element={<Templatemaster />} />
                <Route path="assignapplication" element={<Assignapplication />} />
                <Route path="rolesrights" element={<Rolesrights />} />
                <Route path="itemclass" element={<Itemclass />} />
                <Route path="itemcategory" element={<Itemcategory />} />
                <Route path="itemtype" element={<Itemtype />} />
                <Route path="Itemunit" element={<Itemunit />} />
                <Route path="ApointmentSetup" element={<ApointmentSetup />} />
                <Route path="DoctorRoaster" element={<DoctorRoaster />} />
                <Route path="NewPatientAppointment" element={<PatientRegistration />} />
                <Route path="rolemaster" element={<Rolemaster />} />
                <Route path="departmenttype" element={<Departmenttype />} />
                <Route path="departmentmaster" element={<Departmentmaster />} />
                <Route path="countrymaster" element={<Countrymaster />} />
                <Route path="statemaster" element={<Statemaster />} />
                <Route path="districtmaster" element={<Districtmaster />} />
                <Route path="RegisterEmployee" element={<RegisterEmployee />} />
                <Route path="ViewSearchEmployee" element={<ViewSearchEmployee />} />
                <Route path="religionmaster" element={<Religionmaster />} />
                <Route path="hospitalmaster" element={<Hospitalmaster />} />
                <Route path="createusermaster" element={<Createusermaster />} />
                <Route path="userdepartment" element={<Userdepartment />} />
                <Route path="Identificationmaster" element={<Identificationmaster />} />
                <Route path="rcmc" element={<RCMC />} />
                <Route path="treatmentadvicemaster" element={<Treatmentadvicemaster />} />
                <Route path="medicaladvicemaster" element={<MedicalAdviceMaster />} />
                <Route path="approveemployee" element={<Approveemployee />} />
                <Route path="frequencymaster" element={<Frequencymaster />} />
                <Route path="opdmaster" element={<OpdMaster />} />
                <Route path="AppointmentForFollowUpPatient" element={<UpdatePatientRegistration />} />
                <Route path="abdm-milestone2" element={<AbdmMilestone2 />} />
                <Route path="mainchargecode" element={<Mainchargecode />} />
                <Route path="subchargecode" element={<Subchargecode />} />
                <Route path="labregistration" element={<Labregistration />} />
                <Route path="uommaster" element={<UOMMaster />} />
                <Route path='samplecollectionmaster' element={<SampleCollectionMaster />} />
                <Route path="investigationpricing" element={<InvestigationPricingMaster />} />
                <Route path="opdpreconsultation" element={<OpdPreconsultation />} />
                <Route path="investigationmaster" element={<InvestigationMaster />} />
                <Route path="Drugmaster" element={<Drugmaster />} />
                <Route path="OpeningBalanceEntry" element={<OpeningBalanceEntry />} />
                <Route path="OpeningBalanceApprovalList" element={<OpeningBalanceApprovalList />} />
                <Route path="OPDServiceMaster" element={<OPDServiceMaster />} />
                <Route path="ServiceCategory" element={<ServiceCategoryMaster />} />
                <Route path="ItemSection" element={<ItemSection />} />
                <Route path="HSNMaster" element={<HSNMaster />} />
                <Route path="view-and-update" element={<ViewAndUpdate />} />
                <Route path="PackageMaster" element={<PackageMaster />} />
                <Route path="PackageInvestigationMaster" element={<PackageInvestigationMaster />} />
                <Route path="PendingForBilling" element={<PendingForBilling />} />
                <Route path="OPDBillingDetails" element={<OPDBillingDetails />} />
                <Route path="LabBillingDetails" element={<LabBillingDetails />} />
                <Route path="StockStatusReport" element={<StockStatusReport />} />
                {/* <Route path="OPDWaitingList" element={<OpdWaitingList />} /> */}
                <Route path="UpdateLabRegistration" element={<UpdateLabRegistration />} />
                <Route path="UpdateUnitRate" element={<UpdateUnitRate />} />
                <Route path="DrugExpiry" element={<DrugExpiry />} />
                <Route path="PendingSampleCollection" element={<PendingSampleCollection />} />
                <Route path="PhysicalStockAdjustment" element={<PhysicalStockAdjustment />} />
                <Route path="PhysicalStockAdjustmentViewUpdate" element={<PhysicalStockAdjustmentViewUpdate />} />
                <Route path="PhysicalStockAdjustmentApproval" element={<PhysicalStockAdjustmentApproval />} />
                <Route path="SampleValidation" element={<SampleValidation />} />
                <Route path="PendingForSampleCollection" element={<PendingForSampleCollection />} />
                <Route path="PendingForResultEntry" element={<PendingForResultEntry />} />
                <Route path="PhysicalStockTakingRegister" element={<PhysicalStockTakingRegister />} />
                <Route path="OpeningBalanceRegister" element={<OpeningBalanceRegister />} />
                <Route path="OpdWaitingList" element={<GeneralMedicineWaitingList />} />
                <Route path="SampleMaster" element={<SampleMaster />} />
                <Route path="PatientwiseBilldatails" element={<PatientwiseBilldatails />} />
                <Route path="ResultValidation" element={<ResultValidation />} />
                <Route path="UpdateResultValidation" element={<UpdateResultValidation />} />
                <Route path="OpdRecallPatient" element={<OpdRRecallPatient />} />
                <Route path="CreateIndent" element={<IndentCreation />} />
                <Route path="ViewUpdateIndent" element={<ViewUpdateIndent />} />
                <Route path="PendingIndentApproval" element={<PendingIndent />} />
                <Route path="InvestigationMethodologyMaster" element={<InvestigationMethodology />} />
                <Route path="TrackIndent" element={<TrackIndent />} />
                <Route path="InvestigationCategoryMaster" element={<InvestigationCategoryMaster />} />
                <Route path="IndentIssue" element={<IndentIssue />} />
                <Route path="IndentApproval" element={<IndentApproval />} />
                <Route path="TokenDisplay" element={<PatientWaitingList />} />
                <Route path="MedicineIssueRegister" element={<ItemIssueRegister />} />
                <Route path="IssueReferenceReport" element={<IssueReferenceReport />} />
                <Route path="CareLevelMaster" element={<CareLevelMaster />} />
                <Route path="WardCategoryMaster" element={<WardCategoryMaster />} />
                <Route path="WardManagementMaster" element={<WardManagementMaster />} />
                <Route path="RoomCategoryMaster" element={<RoomCategoryMaster />} />
                <Route path="RoomMasterScreen" element={<RoomMasterScreen />} />
                <Route path="BedManagement" element={<BedManagement />} />
                <Route path="BedStatusMaster" element={<BedStatusMaster />} />
                <Route path="FamilyHistoryMaster" element={<FamilyHistoryMaster />} />
                <Route path="/ProcedureMaster" element={<ProcedureMaster />} />
                <Route path="/ProcedureTypeMaster" element={<ProcedureTypeMaster />} />
                <Route path="/BedTypeMaster" element={<BedTypeMaster />} />
                <Route path="/PatientAdmission" element={<PatientAdmission />} />
                <Route path="/MealTypeMaster" element={<MealTypeMaster />} />
                <Route path="/DietTypeMaster" element={<DietTypeMaster />} />
                <Route path="/DietPreferenceMaster" element={<DietPreferenceMaster />} />
                <Route path="/DietScheduleMaster" element={<DietScheduleMaster />} />
                <Route path="ItemReceivingMainScreen" element={<ItemReceivingMainScreen />} />
                <Route path="/AdmissionStatusMaster" element={<AdmissionStatusMaster />} />
                <Route path="/IntakeItemMaster" element={<IntakeItemMaster />} />
                <Route path="/PatientacuityMaster" element={<PatientacuityMaster />} />
                <Route path="/OutputTypeMaster" element={<OutputTypeMaster />} />
                <Route path="/IntakeTypeMaster" element={<IntakeTypeMaster />} />
                <Route path="/InpatientMaster" element={<InpatientMaster />} />
                <Route path="/SpecialityMaster" element={<SpecialityMaster />} />
                <Route path="/BillingPolicyMaster" element={<BillingPolicyMaster />} />
                <Route path="/DesignationMaster" element={<DesignationMaster />} />
                <Route path="/OPDQuestionnaireMaster" element={<OPDQuestionnaireMaster />} />
                <Route path="/OptionValueMaster" element={<OptionValueMaster />} />
                <Route path="/QuestionHeadingMaster" element={<QuestionHeadingMaster />} />
                <Route path="/ToothConditionMaster" element={<ToothConditionMaster />} />
                <Route path="/SpectacleUseMaster" element={<SpectacleUseMaster />} />
                <Route path="/EyeWearUseMaster" element={<EyeWearUseMaster />} />
                <Route path="/BookedStatusMaster" element={<BookedStatusMaster />} />
                <Route path="/OpthColorVisionMaster" element={<OpthColorVisionMaster />} />
                <Route path="/OpthDistanceVisionMaster" element={<OpthDistanceVisionMaster />} />
                <Route path="/OpthNearVisionMaster" element={<OpthNearVisionMaster />} />
                <Route path="/PatientPreparationMaster" element={<PatientPreparationMaster />} />
                <Route path="/ObConceptionMaster" element={<ObConceptionMaster />} />
                <Route path="/ObConsanguinityMaster" element={<ObConsanguinityMaster />} />
                <Route path="/PresentationMaster" element={<PresentationMaster />} />
                <Route path="/TrimesterMaster" element={<TrimesterMaster />} />
                <Route path="/CervixPosition" element={<CervixPosition />} />
                <Route path="/PelvisType" element={<PelvisType />} />
                <Route path="/StationPresentingMaster" element={<StationPresentingMaster />} />
                <Route path="/SterilisationMaster" element={<SterilisationMaster />} />
                <Route path="/SmearResultMaster" element={<SmearResultMaster />} />
                <Route path="/MenstrualFlowMaster" element={<MenstrualFlowMaster />} />
                <Route path="/MenstrualPatternMaster" element={<MenstrualPatternMaster />} />
                <Route path="/MenarcheMaster" element={<MenarcheMaster />} />
                <Route path="/LabResultAmendment" element={<LabResultAmendment />} />
                <Route path="/ItemFacility" element={<ItemFacility />} />
                <Route path="/LabReports" element={<LabReports />} />
                <Route path="/InvestigationRegister" element={<InvestigationRegister />} />
                <Route path="/TATReport" element={<TATReport />} />
                <Route path="/ResultAmendmentReport" element={<ResultAmendmentReport />} />
                <Route path="EntMasTonsilGrade" element={<EntMasTonsilGradeMaster />} />
                <Route path="/ReceivingReport" element={<ReceivingReport />} />
                <Route path="/ReturnRegister" element={<ReturnRegister />} />
                <Route path="/BookingAppointmentHistory" element={<BookingAppointmentHistory />} />
                <Route path="/OrderTrackingReport" element={<OrderTrackingReport />} />
                <Route path="/PendingInvestigationsReport" element={<PendingInvestigationsReport />} />
                <Route path="/SampleRejectionReport" element={<SampleRejectionReport />} />                <Route path="*" element={<PageNotFound />} />
                <Route path="/RadiologyInvestigationMaster" element={<RadiologyInvestigationMaster />} />
                <Route path="/MembraneStatusMaster" element={<MembraneStatusMaster />} />
                <Route path="/LensTypeMaster" element={<LensTypeMaster />} />
                <Route path="/OpthMasSpectacleUse" element={<OpthMasSpectacleUse />} />
                <Route path="/ImmunisationStatus" element={<ImmunisationStatus />} />
                <Route path="/LiquorMaster" element={<LiquorMaster />} />
                <Route path="/CervixConsistencyMaster" element={<CervixConsistencyMaster />} />
                <Route path="/EarTmStatusMaster" element={<EarTmStatusMaster />} />
                <Route path="/EarCanalMaster" element={<EarCanalMaster />} />
                <Route path="/EarRinneMaster" element={<EarRinneMaster />} />
                <Route path="/EarWeberMaster" element={<EarWeberMaster />} />
                <Route path="/EntMasSeptum" element={<EntMasSeptum />} />
                <Route path="/EntMasMucosaMaster" element={<EntMasMucosaMaster />} />
                <Route path="/NonDrugMaster" element={<NonDrugMaster />} />
                <Route path="/PatientListForAdmission" element={<PatientListForAdmission />} />
                <Route path="/InpatientAdmission" element={<InpatientAdmission />} />
                <Route path="/ItemStockLedgerReport" element={<ItemStockLedgerReport />} />
                <Route path="/AppointmentSummaryReport" element={<AppointmentSummaryReport />} />
                <Route path="/DailyCancellationReport" element={<DailyCancellationReport />} />
                <Route path="/CommonStatusMaster" element={<CommonStatusMaster />} />
                <Route path="/BloodDonationHDR" element={<BloodDonationHDR />} />
                <Route path="/BloodInventoryStatus" element={<BloodInventoryStatus />} />
                <Route path="/BloodTestMaster" element={<BloodTestMaster />} />
                <Route path ="/BloodCompatibilityMaster" element={<BloodCompatibilityMaster />} />
                <Route path="/CrossMatchType" element={<CrossMatchType />} />
                <Route path="/BagTypeMaster" element={<BagTypeMaster />} />
                <Route path="/BloodCollectionTypeMaster" element={<BloodCollectionTypeMaster />} />
                <Route path="/BloodDonationStatusMaster" element={<BloodDonationStatusMaster />} />
                <Route path="/BloodDonationType" element={<BloodDonationType />}/>
                <Route path="/WardManagement" element={<WardManagement/>} />
                <Route path="/PatientRegistrationRadiologyBooking" element={<PatientRegistrationRadiologyBooking/>} />
                <Route path="/RadiologyBookingRegisteredPatient" element={<RadiologyBookingRegisteredPatient/>} />
                <Route path="/DonorRegistration" element={<DonorRegistration/>} />
                <Route path="/XRAYInvestigation" element={<XRAYInvestigation/>} />
                <Route path="/DonorViewUpdate" element={<DonorRegistrationViewUpdate/>} />
                <Route path="/USGInvestigation" element={<USGInvestigation/>} />
                <Route path="/MRIInvestigation" element={<MRIInvestigation/>} />
                <Route path="/CTInvestigation" element={<CTInvestigation/>} />
                <Route path="/PETInvestigation" element={<PETInvestigation/>} />
                <Route path="/PendingBloodCollection" element={<PendingBloodCollection/>} />
                <Route path="/PendingForMandatoryTestingList" element={<PendingForMandatoryTestingList/>}/>
                <Route path="/PendingComponentGeneration" element={<PendingComponentGeneration/>} />
                <Route path="/BloodUnitStatus" element={<BloodUnitStatus />}/>
                <Route path="/RadiologyPACSStudyList" element={<RadiologyPACSStudyList/>} />
                <Route path="/RadiologyTemplateMaster" element={<RadiologyTemplateMaster/>} />
                <Route path="/LaboratoryTemplateMaster" element={<LaboratoryTemplateMaster/>} />

                <Route path="/PendingListRadiologyReport" element={<PendignListRadiologyReport/>} />
                <Route path="/BloodComponentMaster" element={<BloodComponentMaster/>}/>
                <Route path='/BloodFailureReasonMaster' element={<BloodFailureReasonMaster/>}/>
                <Route path="/OPDReports" element={<OPDReports/>} />
                <Route path="/PendingForRadiologyBilling" element={<PendingForRadiologyBilling/>} />
                <Route path="/RequestForBlood" element={<RequestForBlood/>} />
                <Route path="/PendingBloodRequests" element={<PendingBloodRequests/>} />
                <Route path="/BloodRequestTracking" element={<BloodRequestTracking/>} />
                <Route path="/OpdRegister" element={<OPDRegister/>} />
                <Route path="/PendingForCrossMatch" element={<PendingForCrossMatch/>} />
                <Route path="/PendingForIssue" element={<PendingForIssue/>} />
                <Route path="/BloodInventoryStockReport" element={<BloodInventoryStockReport/>} />
                <Route path="/ComponentWiseStockReport" element={<ComponentWiseStockReport/>} />
                  <Route path="/ComponentExpiryReport" element={<ComponentExpiryReport/>} />
                  <Route path="/DiscardAnalysisReport" element={<DiscardAnalysisReport/>} />
                 <Route path="/donor-deferral-history-report" element={<DonorDeferralHistoryReport/>} />
                <Route path="/blood-component-discard" element={<BloodComponentDiscard/>} />


                <Route path="/UsageByWardOTReport" element={<UsageByWardOTReport/>} />
                <Route path="/printBarcode" element={<PrintBarcode/>} />
                <Route path="/BloodBankStockAndAvailability" element={<BloodBankStockAndAvailability/>} />
                <Route path="/OPDBillingRegister" element={<OPDBillingRegister/>} />
                <Route path="/LabBillingRegister" element={<LabBillingRegister/>} />
                <Route path="RadiologyBillingRegister" element={<RadiologyBillingRegister/>} />
                <Route path="/CollectionReportServiceCategory" element={<CollectionReportServiceCategory/>} />
                <Route path="/CashierWiseCollectionReport" element={<CashierWiseCollectionReport/>} />
                <Route path="/InsuranceMaster" element={<InsuranceMaster/>}/>
                <Route path="/TPAMaster" element={<TPAMaster/>}/>
                <Route path="/IPDPackageMaster" element={<IPDPackageMaster/>}/>
                <Route path="/CorporateMaster" element={<CorporateMaster/>}/>
                <Route path="/IPDConsultationTariff" element={<IPDConsultationTariff/>}/>
                <Route path="/PackageConfiguration" element={<PackageConfiguration/>}/>
                <Route path="/InsuranceTPAMapping" element={<InsuranceTPAMapping/>}/>
                <Route path="/OPDHolidayMaster" element={<OPDHolidayMaster/>} />       
                <Route path="/ProcedurePricing" element={<ProcedurePricing/>} />
                <Route path="/SurgeryMaster" element={<SurgeryMaster/>} />
                <Route path="/SurgeryPricing" element={<SurgeryPricing/>} />
                <Route path="/BillingTemplate" element={<BillingTemplate/>} />
                <Route path="/OpdVision" element={<OpdVision/>} />
                <Route path="/OBGDetails" element={<OBGDetails/>} />
                <Route path="/EarExamination" element={<EarExamination/>} />
                {/* <Route path="/GynaMaster" element={<GynaMaster/>} /> */}
                <Route path="/pendingPrescription" element={<PrescriptionList/>} />
                <Route path="/PatientSearchForAdmission" element={<PatientSearchForAdmission/>} />
                <Route path="/IPDTransferReason" element={<IPDTransferReason/>} />
                <Route path="/IPDServiceCategory" element={<IPDServiceCategory/>} />
                <Route path="/IPDServiceSubcategory" element={<IPDServiceSubcategory/>} />
                <Route path="/PatientDischargeCondition" element={<PatientDischargeCondition/>} />
                <Route path="/PatientDischargeReason" element={<PatientDischargeReason/>} />
                <Route path="/BillingRefundDetails" element={<BillingRefundDetails/>} />
                <Route path="/CreatePreauthRequest" element={<CreatePreauthRequest/>} />
                <Route path="/PreAuthViewAndUpdate" element={<PreAuthViewAndUpdate/>} />
                <Route path="/InsuranceResponse" element={<InsuranceResponse/>} />
                <Route path="/PatientBillSettlement" element={<PatientBillSettlement/>} />
                <Route path="/CreateClaimRequest" element={<CreateClaimRequest/>} />
                <Route path="/PendingIpdBillList" element={<PendingIpdBillList/>} />
                <Route path="/DieticianDashboard" element={<DieticianDashboard/>} />
                <Route path="/IPDAdvanceCollection" element={<IPDAdvanceCollection/>} />
                {/* <Route path="/RoomTariff" element={<RoomTariffMaster/>} /> */}
                <Route path="/NonMedicalConsumable" element={<NonConsumableMaster/>} />
                <Route path="/IPDDischargeRecords" element={<IPDDischargeRecords/>} />
                <Route path="/SurgeryTypeMaster" element={<SurgeryTypeMaster />} />
                <Route path="/AddPrescription" element={<AddPrescription />} />
                <Route path="/ActiveAdmissionList" element={<ActiveAdmissionList />} />
                <Route path="/OperationTheatre" element={<OperationTheatre />} />
                <Route path="/OTDaysAllocation" element={<OTDaysAllocation />} />
                <Route path="/DepartmentIndentReturn" element={<DepartmentIndentReturn/>} />
                <Route path="/AnaesthesiaTypeMaster" element={<AnaesthesiaTypeMaster/>} />
                <Route path="/AnaesthesiaInstructionMaster" element={<AnaesthesiaInstructionMaster/>} />
                <Route path="/OTScheduleChangeReason" element={<OTScheduleChangeReasonMaster/>} />
                <Route path="/OTChecklistMaster" element={<OTChecklistMaster/>} />
                <Route path="/OTTeamRoleMaster" element={<OTTeamRoleMaster/>} />
                <Route path="/OTPriorityMaster" element={<OTPriorityMaster/>} />
                <Route path="/OTComplicationMaster" element={<OTComplicationMaster/>} />
                <Route path="/BrandMaster" element={<BrandMaster/>} />
                <Route path="/ManufacturerMaster" element={<ManufacturerMaster/>} />
                <Route path="/ProcedureWorklist" element={<ProcedureWorklist/>} />
                <Route path="/OTRequestFromIPD" element={<OTRequestFromIPD/>} />
                <Route path="/OTDashboard" element={<OTDashboard/>} />
                <Route path="/PendingOTReview" element={<PendingOTReview/>} />
                <Route path="/OTBookingHistory" element={<OTBookingHistory/>} />
                <Route path="/OTBookingStatusMaster" element={<OTBookingStatusMaster/>} />
                <Route path="/OTPatientReceiptPending" element={<OTPatientReceiptPending/>} />
                <Route path="/OTPreOperativeChecklist" element={<OTPreOperativeChecklist/>} />
                <Route path="/NISRegister" element={<NISRegister/>} />
                <Route path="/OTSurgeryExecution" element={<OTSurgeryExecution/>} />
                <Route path="/PACClearance" element={<PACClearance/>} />
                <Route path="/opd-patient-queue" element={<OpdPatientQueue />} />
                <Route path="/patient-consent" element={<PatientConsent />} />
                <Route path="/post-operative-recovery" element={<PostOperativeRecovery />} />
                <Route path="/surgery-history" element={<SurgeryHistory />} />
                
                </Route>
            </Route>

            <Route path="*" element={<PageNotFound />} />
          </Routes>
        </Suspense>
      </Router>
    </MenuProvider>
  );
}


export default App;
