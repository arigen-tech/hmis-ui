import { useState, useEffect } from "react"
import Swal from "sweetalert2"
import { getRequest, putRequest } from "../../../service/apiService"
import { GET_WARD_BY_DEPARTMENT, GET_WARD_WISE_DETAILS, UPDATE_ADMISSION_INTERNAL_STATUS, IPD_INTERNAL_STATUS_RWD, GET_IP_DIAGNOSIS_ENTRY, GET_NURSING_MEDICAL_ASSESSMENT } from "../../../config/apiConfig"
import LoadingScreen from "../../../Components/Loading"
import DoctorVisitCaseNotes from "../DoctorVisitCaseNotes"
import ClinicalDashboard from "../ClinicalDashboard"
import BedTransfer from "../BedTransfer"
import VitalsandMonitoring from "../VitalsandMonitoring"
import InvestigationOrderandTracking from "../Investigations"
import DietOrderHistory from "../Diet"
import MedicationModule from "./../MAR"
import DischargeFromWard from "../DischargeFromWard"
import NursingCareModule from "../NursingProcedure/Care"
import IPDInitialAssessment from "../IPDInitialAssessment"
import BloodTransfusion from "../BloodTransfusion"
import AdmissionDetails from "../AdmissionDetails";
import OTDetails from "../OTDetails"
// import OTDetails from "../OTDetails"
import ShiftHandover from "../ShiftHandover"
import { formatDateForDisplay } from "../../../utils/dateUtils"
import PatientConsentForm from "../PatientConsentForm/intex"

const WardManagement = () => {
  const [selectedPatient, setSelectedPatient] = useState(null)
  const [patientDiagnoses, setPatientDiagnoses] = useState("")
  const [activeTab, setActiveTab] = useState("Clinical Dashboard")
  const [showPatientList, setShowPatientList] = useState(true)
  const [isPatientListCollapsed, setIsPatientListCollapsed] = useState(false)
  const [wards, setWards] = useState([])
  const [selectedWard, setSelectedWard] = useState(null)
  const [patientData, setPatientData] = useState([])
  const [loadingBeds, setLoadingBeds] = useState(false)
  const [loadingWards, setLoadingWards] = useState(false)
  const [deptView, setDeptView] = useState(null) // null | "critical" | "transfer" | "worklist"
  const [isAssessmentSubmitted, setIsAssessmentSubmitted] = useState(false)
  const [loadingAssessment, setLoadingAssessment] = useState(false)

  useEffect(() => {
    const fetchDiagnoses = async () => {
      if (selectedPatient?.inpatientId) {
        try {
          const response = await getRequest(`${GET_IP_DIAGNOSIS_ENTRY}/${selectedPatient.inpatientId}`)
          if (response?.status === 200 && Array.isArray(response?.response)) {
            const diagnosesList = response.response
              .map(d => d.diagnosis)
              .filter(Boolean)
              .join(", ")
            setPatientDiagnoses(diagnosesList)
          } else {
            setPatientDiagnoses("")
          }
        } catch (error) {
          console.error("Error fetching diagnosis:", error)
          setPatientDiagnoses("")
        }
      } else {
        setPatientDiagnoses("")
      }
    }
    fetchDiagnoses()
  }, [selectedPatient?.inpatientId])

  const dummyCriticalResults = [
    { id: 1, patientName: "Rohit Sharma", bedNo: "B-101", testName: "Potassium", value: "6.8 mmol/L", normalRange: "3.5 - 5.0", reportedTime: "10:45 AM", status: "Critical" },
    { id: 2, patientName: "Anita Verma", bedNo: "B-104", testName: "Hemoglobin", value: "5.2 g/dL", normalRange: "12 - 16", reportedTime: "11:10 AM", status: "Critical" },
    { id: 3, patientName: "Suresh Iyer", bedNo: "B-108", testName: "Blood Glucose", value: "480 mg/dL", normalRange: "70 - 140", reportedTime: "12:02 PM", status: "Critical" },
  ]


  const dummyWorklist = [
    { id: 1, task: "Administer IV Antibiotics", patientName: "Rohit Sharma", bedNo: "B-101", priority: "High", assignedTo: "Nurse Priya", dueTime: "01:00 PM", status: "Pending" },
    { id: 2, task: "Change Dressing", patientName: "Anita Verma", bedNo: "B-104", priority: "Medium", assignedTo: "Nurse Kavita", dueTime: "01:30 PM", status: "Pending" },
    { id: 3, task: "Vitals Recheck", patientName: "Suresh Iyer", bedNo: "B-108", priority: "High", assignedTo: "Nurse Priya", dueTime: "12:45 PM", status: "Completed" },
    { id: 4, task: "Collect Blood Sample", patientName: "Meena Kapoor", bedNo: "B-102", priority: "Low", assignedTo: "Nurse Ritu", dueTime: "02:00 PM", status: "Pending" },
  ]

  const getPriorityBadgeColor = (priority) => {
    switch (priority) {
      case "High": return "danger"
      case "Medium": return "warning"
      case "Low": return "secondary"
      default: return "secondary"
    }
  }

  const getGenericStatusBadgeColor = (status) => {
    switch (status) {
      case "Critical": return "danger"
      case "Pending": return "warning"
      case "Approved": return "primary"
      case "In Progress": return "info"
      case "Completed": return "success"
      default: return "secondary"
    }
  }

  useEffect(() => {
    const fetchWards = async () => {
      try {
        setLoadingWards(true)
        const deptId = localStorage.getItem("departmentId") || sessionStorage.getItem("departmentId") || 1
        const response = await getRequest(`${GET_WARD_BY_DEPARTMENT}?departmentId=${deptId}`)
        if (response && response.response) {
          setWards(response.response)
          if (response.response.length > 0) {
            setSelectedWard(response.response[0])
          }
        }
      } catch (error) {
        console.error("Error fetching wards by department:", error)
      } finally {
        setLoadingWards(false)
      }
    }
    fetchWards()
  }, [])

  const fetchBeds = async () => {
    if (!selectedWard) return
    try {
      setLoadingBeds(true)
      const response = await getRequest(`${GET_WARD_WISE_DETAILS}/${selectedWard.wardId}`)
      if (response && response.response) {
        const mappedBeds = response.response.map((bed) => ({
          id: bed.bedId,
          bedNo: bed.bedNumber || `Bed-${bed.bedId}`,
          patientName: bed.patientName || "Vacant",
          ageGender: [bed.age, bed.gender].filter(Boolean).join("/") || "",
          admissionNo: bed.admissionNo || "",
          uhidNo: bed.uhidNo || bed.uhidNO || bed.uhid || "",
          admissionDate: bed.admitDate || "",
          doctorName: bed.doctorName || "",
          from: "",
          days: bed.days || 0,
          currentDay: bed.days || 0,
          status: !bed.ipdInternalStatus || String(bed.ipdInternalStatus).trim().toUpperCase() === "VACANT"
            ? "VACANT"
            : (String(bed.ipdInternalStatus).trim().toUpperCase() === "RWD" ? "RW" : (String(bed.ipdInternalStatus).trim().toUpperCase() === "RD" ? "RFD" : String(bed.ipdInternalStatus).trim().toUpperCase())),
          ward: selectedWard.wardName,
          diagnosis: bed.diagnosis || "",
          admissionTime: "",
          patientId: bed.patientId,
          inpatientId: bed.ipdPatientId,
          doctorId: bed.doctorId,
          bloodGroupId: bed.bloodGroupId ?? null,
          bloodGroup: bed.bloodGroup || null
        }))
        setPatientData(mappedBeds)
      } else {
        setPatientData([])
      }
    } catch (error) {
      console.error("Error fetching bed data:", error)
      setPatientData([])
    } finally {
      setLoadingBeds(false)
    }
  }

  useEffect(() => {
    fetchBeds()
  }, [selectedWard])

  // Updated tab order as per requirement
  const caseSheetTabs = [
    "Admission Details",
    "IPD Initial Assessment",
    "Clinical Dashboard",
    "Doctor Visit / Case Notes",
    "Vitals & Monitoring",
    "Investigations / Orders",
    "Medication / MAR",
    "Blood / Transfusion",
    "OT Details",
    "Patient Consent",
    "Nursing Care / Procedures",
    "Diet",
    "Shift Handover",
    "Ward / Bed Transfer",
    "Discharge"
  ]

  const stats = {
    vacantBeds: patientData.filter(p => p.status === 'VACANT').length,
    reportedToWard: patientData.filter(p => p.status === 'RW').length,
    transferPending: patientData.filter(p => p.status === 'TRP').length,
    inOperationTheater: patientData.filter(p => p.status === 'IOT').length,
    inLaborRoom: patientData.filter(p => p.status === 'LR').length,
    readyForDischarge: patientData.filter(p => p.status === 'RFD').length,
    dischargeInProcess: patientData.filter(p => p.status === 'DIP').length,
    notReported: patientData.filter(p => p.status === 'NRW').length,
    totalBeds: patientData.length
  }

  const checkAssessmentAndSetPatient = async (patient) => {
    setSelectedPatient(patient)
    setLoadingAssessment(true)
    try {
      const response = await getRequest(`${GET_NURSING_MEDICAL_ASSESSMENT}/${patient.inpatientId}`)
      if (response?.status === 200 && response?.response) {
        setIsAssessmentSubmitted(true)
        setActiveTab("Clinical Dashboard")
      } else {
        setIsAssessmentSubmitted(false)
        setActiveTab("IPD Initial Assessment")
      }
    } catch (error) {
      console.error("Error fetching assessment:", error)
      setIsAssessmentSubmitted(false)
      setActiveTab("IPD Initial Assessment")
    } finally {
      setLoadingAssessment(false)
    }
  }

  const handlePatientSelect = (patient) => {
    if (patient.status === "VACANT") {
      return
    }
    if (patient.status === "NRW") {
      Swal.fire({
        title: "This patient not reported in ward",
        text: "Do you want to admit this patient?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Patient reported",
        cancelButtonText: "Cancel"
      }).then(async (result) => {
        if (result.isConfirmed) {
          if (!patient.inpatientId) {
            Swal.fire({
              title: "Error",
              text: "Inpatient Admission ID not found for this patient.",
              icon: "error"
            })
            return
          }
          try {
            const res = await putRequest(`${UPDATE_ADMISSION_INTERNAL_STATUS}/${patient.inpatientId}/${IPD_INTERNAL_STATUS_RWD}`, {})
            if (res && (res.status === 200 || res.status === 201)) {
              Swal.fire({
                title: "Success",
                text: "Patient reported to ward successfully.",
                icon: "success"
              }).then(() => {
                const updatedPatient = { ...patient, status: "RW" }
                checkAssessmentAndSetPatient(updatedPatient)
                fetchBeds()
              })
            } else {
              Swal.fire({
                title: "Error",
                text: res?.data?.message || "Failed to update patient status.",
                icon: "error"
              })
            }
          } catch (error) {
            console.error("Error updating patient status:", error)
            Swal.fire({
              title: "Error",
              text: "Something went wrong while reporting the patient.",
              icon: "error"
            })
          }
        }
      })
      return
    }
    checkAssessmentAndSetPatient(patient)
  }

  const handleBackToCards = () => {
    setSelectedPatient(null)
  }

  const getBoxBackgroundColor = (status) => {
    switch (status) {
      case "VACANT": return "#d4edda"
      case "NRW": return "#f8d7da"
      case "RW": return "#cce5ff"
      case "TRP": return "#fff3cd"
      case "IOT": return "#d1ecf1"
      case "LR": return "#f8d7da"
      case "RFD": return "#fff3cd"
      case "DIP": return "#e2e3e5"
      default: return "#f8f9fa"
    }
  }

  const getTextColor = () => "#212529"

  const getBorderColor = (status) => {
    switch (status) {
      case "VACANT": return "#28a745"
      case "NRW": return "#dc3545"
      case "RW": return "#007bff"
      case "TRP": return "#fd7e14"
      case "IOT": return "#17a2b8"
      case "LR": return "#e83e8c"
      case "RFD": return "#ffc107"
      case "DIP": return "#17a2b8"
      default: return "#6c757d"
    }
  }

  const getStatusBadgeColor = (status) => {
    switch (status) {
      case "VACANT": return "success"
      case "NRW": return "danger"
      case "RW": return "primary"
      case "TRP": return "warning"
      case "IOT": return "info"
      case "LR": return "danger"
      case "RFD": return "warning"
      case "DIP": return "info"
      default: return "secondary"
    }
  }

  const getStatusLabel = (status) => {
    switch (status) {
      case "VACANT": return "Vacant"
      case "NRW": return "Not Reported to Ward"
      case "RW": return "Reported to Ward"
      case "TRP": return "Transferred Patient"
      case "OT": return "In Operation Theater"
      case "LR": return "In Labor Room"
      case "RFD": return "Ready for Discharge"
      case "DIP": return "Discharge In Process"
      default: return status
    }
  }

  return (
    <div className="content-wrapper">
      <div className="row">
        <div className="col-12 grid-margin stretch-card">
          <div className="card form-card">
            <div className="card-header">
              <div className="d-flex justify-content-between align-items-center">
                <div className="d-flex align-items-center">
                  <h4 className="card-title p-2 mb-0 ps-0 me-3">Ward Management</h4>
                  {loadingWards ? (
                    <div className="d-flex align-items-center ms-2">
                      <div className="spinner-border spinner-border-sm text-primary me-2" role="status">
                        <span className="visually-hidden">Loading...</span>
                      </div>
                      <span className="text-muted small">Loading Wards...</span>
                    </div>
                  ) : wards.length > 1 ? (
                    <select
                      className="form-select form-select-sm fw-bold text-dark"
                      style={{ width: "auto", minWidth: "200px", fontWeight: "700", borderColor: "#adb5bd" }}
                      value={selectedWard?.wardId || ""}
                      onChange={(e) => {
                        const ward = wards.find(w => w.wardId === Number(e.target.value))
                        setSelectedWard(ward)
                      }}
                    >
                      {wards.map((ward) => (
                        <option key={ward.wardId} value={ward.wardId} style={{ fontWeight: "normal" }}>
                          {ward.wardName ? ward.wardName.trim() : ""}
                        </option>
                      ))}
                    </select>
                  ) : wards.length === 1 ? (
                    <span className="badge bg-info text-dark fs-6 fw-semibold" style={{ padding: "6px 8px" }}>
                      {wards[0].wardName ? wards[0].wardName.trim() : ""}
                    </span>
                  ) : (
                    <span className="text-muted small ms-2">No Wards Available</span>
                  )}
                </div>

                {!selectedPatient && (
                  <div className="d-flex align-items-center gap-2 topBtnGroup">
                    <button
                      type="button"
                      className={`btn btn-sm ${deptView === "critical" ? "btn-danger" : "btn-outline-danger"}`}
                      onClick={() => setDeptView(deptView === "critical" ? null : "critical")}
                    >
                      Critical Results
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm ${deptView === "transfer" ? "btn-warning" : "btn-outline-warning"}`}
                      onClick={() => setDeptView(deptView === "transfer" ? null : "transfer")}
                    >
                      Transfer List
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm ${deptView === "worklist" ? "btn-success" : "btn-outline-success"}`}
                      onClick={() => setDeptView(deptView === "worklist" ? null : "worklist")}
                    >
                      Worklist
                    </button>
                  </div>
                )}

                {selectedPatient && (
                  <div className="flex-grow-1 d-flex justify-content-end">
                    <button className="btn btn-light btn-sm" onClick={handleBackToCards}>
                      <i className="fa fa-arrow-left me-1"></i>
                      <span>Nursing Home</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
            <div className="mt-2">
              {!selectedPatient && deptView && (
                <div className="row mb-3">
                  <div className="col-12">
                    <div className="card">
                      <div className="card-header d-flex justify-content-between align-items-center bg-light">
                        <h6 className="mb-0">
                          {deptView === "critical" && "Critical Results"}
                          {deptView === "transfer" && "Transfer List "}
                          {deptView === "worklist" && "Worklist "}
                        </h6>
                        <button className="btn btn-sm btn-outline-secondary- btnCloseIn" title="Close" onClick={() => setDeptView(null)}>&#10005;</button>
                      </div>
                      <div className="card-body p-0">
                        <div className="table-responsive">
                          {deptView === "critical" && (
                            <table className="table table-bordered table-hover mb-0 align-middle" style={{ fontSize: "0.85rem" }}>
                              <thead className="table-light">
                                <tr>
                                  <th className="text-center">S No.</th>
                                  <th>Patient</th>
                                  <th>Bed No</th>
                                  <th>Test</th>
                                  <th>Value</th>
                                  <th>Normal Range</th>
                                  <th>Reported Time</th>
                                  <th className="text-center">Status</th>
                                </tr>
                              </thead>
                              <tbody>
                                {dummyCriticalResults.map((row, idx) => (
                                  <tr key={row.id}>
                                    <td className="text-center">{idx + 1}</td>
                                    <td>{row.patientName}</td>
                                    <td>{row.bedNo}</td>
                                    <td>{row.testName}</td>
                                    <td className="fw-bold text-danger">{row.value}</td>
                                    <td>{row.normalRange}</td>
                                    <td>{row.reportedTime}</td>
                                    <td className="text-center">
                                      <span className={`badge bg-${getGenericStatusBadgeColor(row.status)}`}>
                                        {row.status}
                                      </span>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          )}

                          {deptView === "transfer" && (
                            <div className="p-3">
                              <BedTransfer selectedWard={selectedWard} isWardLevel={true} onTransferSuccess={() => fetchBeds()} />
                            </div>
                          )}

                          {deptView === "worklist" && (
                            <table className="table table-bordered table-hover mb-0 align-middle" style={{ fontSize: "0.85rem" }}>
                              <thead className="table-light">
                                <tr>
                                  <th className="text-center">S No.</th>
                                  <th>Task</th>
                                  <th>Patient</th>
                                  <th>Bed No</th>
                                  <th className="text-center">Priority</th>
                                  <th>Assigned To</th>
                                  <th>Due Time</th>
                                  <th className="text-center">Status</th>
                                </tr>
                              </thead>
                              <tbody>
                                {dummyWorklist.map((row, idx) => (
                                  <tr key={row.id}>
                                    <td className="text-center">{idx + 1}</td>
                                    <td>{row.task}</td>
                                    <td>{row.patientName}</td>
                                    <td>{row.bedNo}</td>
                                    <td className="text-center">
                                      <span className={`badge bg-${getPriorityBadgeColor(row.priority)}`}>
                                        {row.priority}
                                      </span>
                                    </td>
                                    <td>{row.assignedTo}</td>
                                    <td>{row.dueTime}</td>
                                    <td className="text-center">
                                      <span className={`badge bg-${getGenericStatusBadgeColor(row.status)}`}>
                                        {row.status}
                                      </span>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          )}

                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Summary Stats at Top */}
              {!selectedPatient && (
                <div className="row ">
                  <div className="col-12">
                    <div className="alert-primary p-1 rounded">
                      <div className="d-flex justify-content-around flex-wrap">
                        <div className="text-center px-3 py-1">
                          <div className="fw-bold fs-4 text-success">{stats.vacantBeds}</div>
                          <div className="small">Vacant Beds</div>
                        </div>
                        <div className="text-center px-3 py-1">
                          <div className="fw-bold fs-4 text-danger">{stats.notReported}</div>
                          <div className="small">Not Reported</div>
                        </div>
                        <div className="text-center px-3 py-1">
                          <div className="fw-bold fs-4 text-primary">{stats.reportedToWard}</div>
                          <div className="small">Reported to Ward</div>
                        </div>
                        <div className="text-center px-3 py-1">
                          <div className="fw-bold fs-4 text-warning">{stats.transferPending}</div>
                          <div className="small">Transfer Pending</div>
                        </div>
                        <div className="text-center px-3 py-1">
                          <div className="fw-bold fs-4 text-info">{stats.inOperationTheater}</div>
                          <div className="small">In Operation Theater</div>
                        </div>
                        <div className="text-center px-3 py-1">
                          <div className="fw-bold fs-4 text-danger">{stats.inLaborRoom}</div>
                          <div className="small">In Labor Room</div>
                        </div>
                        <div className="text-center px-3 py-1">
                          <div className="fw-bold fs-4 text-warning">{stats.readyForDischarge}</div>
                          <div className="small">Ready for Discharge</div>
                        </div>
                        <div className="text-center px-3 py-1">
                          <div className="fw-bold fs-4 text-info">{stats.dischargeInProcess}</div>
                          <div className="small">Discharge In Process</div>
                        </div>
                        <div className="text-center px-3 py-1">
                          <div className="fw-bold fs-4">{stats.totalBeds}</div>
                          <div className="small">Total Beds</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Main Content Area */}
              {!selectedPatient ? (
                <div className="cards-grid-container mt-2">
                  {loadingBeds ? (
                    <div className="d-flex justify-content-center align-items-center py-5 w-100" style={{ minHeight: "200px" }}>
                      <div className="text-center">
                        <div className="spinner-border text-primary" role="status">
                          <span className="visually-hidden">Loading...</span>
                        </div>
                        <div className="mt-2 text-muted fw-bold">Loading Beds...</div>
                      </div>
                    </div>
                  ) : (
                    <div className="row g-2 forCardHeight">
                      {patientData.map((patient) => {
                        const isVacant = patient.status === "VACANT";
                        return (
                          <div key={patient.id} className="col-xxl col-xl col-lg col-md col-sm-6 col-6">
                            <div
                              className="card p-1"
                              style={{
                                minHeight: "140px",
                                cursor: isVacant ? "default" : "pointer",
                                transition: "all 0.3s ease",
                                backgroundColor: getBoxBackgroundColor(patient.status),
                                color: getTextColor(patient.status),
                                border: `2px solid ${getBorderColor(patient.status)}`,
                                borderRadius: "6px"
                              }}
                              onClick={() => !isVacant && handlePatientSelect(patient)}
                              onMouseEnter={(e) => {
                                if (!isVacant) {
                                  e.currentTarget.style.transform = 'translateY(-3px)'
                                  e.currentTarget.style.boxShadow = '0 4px 8px rgba(0,0,0,0.1)'
                                }
                              }}
                              onMouseLeave={(e) => {
                                if (!isVacant) {
                                  e.currentTarget.style.transform = 'translateY(0)'
                                  e.currentTarget.style.boxShadow = 'none'
                                }
                              }}
                            >
                              <div className="text-center mb-1">
                                <span className="badge bg-dark w-100" style={{ opacity: 0.9, fontSize: "0.7rem", padding: "0.2em 0.4em" }}>
                                  {patient.bedNo}
                                </span>
                              </div>
                              <div className="text-center mb-1">
                                <div className="fw-bold" style={{ fontSize: "0.8rem" }}>
                                  {patient.patientName}
                                  {patient.ageGender && (
                                    <span className="ms-1" style={{ fontSize: "0.7rem", opacity: 0.8 }}>
                                      ({patient.ageGender})
                                    </span>
                                  )}
                                </div>
                              </div>
                              {patient.admissionNo ? (
                                <div className="text-center mb-1">
                                  <div className="small fw-bold" style={{ fontSize: "0.65rem" }}>{patient.admissionNo}</div>
                                  {patient.admissionDate && (
                                    <div className="small" style={{ fontSize: "0.6rem", opacity: 0.8 }}>{formatDateForDisplay(patient.admissionDate)}</div>
                                  )}
                                </div>
                              ) : (
                                <div className="text-center mb-1">
                                  <div className="small fw-bold" style={{ fontSize: "0.65rem" }}>-</div>
                                </div>
                              )}
                              {patient.doctorName && (
                                <div className="text-center mb-1">
                                  <div className="small text-truncate" style={{ fontSize: "0.6rem", opacity: 0.9 }}>Dr. {patient.doctorName}</div>
                                </div>
                              )}
                              {patient.currentDay > 0 && (
                                <div className="text-center">
                                  <span className="badge bg-dark" style={{ fontSize: "0.6rem", padding: "0.2em 0.5em" }}>
                                    DAY-{patient.currentDay}
                                  </span>
                                </div>
                              )}
                              <div className="text-center mt-1">
                                <span className={`badge bg-${getStatusBadgeColor(patient.status)} text-white`} style={{ fontSize: '0.6rem', padding: '0.2em 0.5em' }}>
                                  {patient.status === 'VACANT' ? 'VACANT' : patient.status}
                                </span>
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              ) : (
                /* Patient Details with Patient List Sidebar */
                <div className="row mt-0" style={{ marginLeft: 0, marginRight: 0 }}>
                  {/* Patient List Sidebar */}
                  {!isPatientListCollapsed ? (
                    <div className="col-md-1" style={{ paddingLeft: 0, paddingRight: 0 }}>
                      <div className="card mb-3 h-100" style={{ borderRadius: 0 }}>
                        <div className="card-header d-flex justify-content-between align-items-center cardHeader">
                          <button className="customIcon" onClick={() => setIsPatientListCollapsed(true)}>
                            <span>Patient List</span>
                            <span className="arrow icofont-rounded-down d-block" style={{ transform: 'rotate(180deg)', transition: 'transform 0.3s ease' }}></span>
                          </button>
                        </div>
                        <div className="card-body p-0" style={{ maxHeight: "500px", overflowY: "auto" }}>
                          {loadingBeds ? (
                            <div className="d-flex justify-content-center align-items-center py-4">
                              <div className="spinner-border spinner-border-sm text-primary" role="status">
                                <span className="visually-hidden">Loading...</span>
                              </div>
                            </div>
                          ) : (
                            <div className="list-group list-group-flush listTabGroup">
                              {patientData.map((patient) => {
                                const isVacant = patient.status === "VACANT";
                                return (
                                  <button
                                    key={patient.id}
                                    className={`list-group-item list-group-item-action ${selectedPatient?.id === patient.id ? 'active' : ''}`}
                                    onClick={() => !isVacant && handlePatientSelect(patient)}
                                    style={{ borderLeft: `2px solid ${getBorderColor(patient.status)}`, cursor: isVacant ? 'default' : 'pointer', borderRadius: 0 }}
                                    disabled={isVacant}
                                  >
                                    <h4 className="fw-bold">{patient.patientName}</h4>
                                    {patient.doctorName && patient.status !== "VACANT" && (
                                      <span className="text-muted mt-1">
                                        <i className="fa fa-stethoscope me-1"></i>
                                        Dr. {patient.doctorName}
                                      </span>
                                    )}
                                  </button>
                                )
                              })}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="col-auto d-flex align-items-start" style={{ paddingLeft: 0 }}>
                      <div className="d-flex align-items-center bg-light- border- mb-1">
                        <button className="patientListDropdown customIcon" onClick={() => setIsPatientListCollapsed(false)}>
                          <span>Patient List</span>
                          <span className="arrow icofont-rounded-down"></span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Patient Details */}
                  <div className={isPatientListCollapsed ? "col-md-12" : "col-md-11"} style={!isPatientListCollapsed ? { paddingLeft: 0, paddingRight: 0 } : {}}>
                    <div className="card" style={!isPatientListCollapsed ? { borderRadius: 0 } : {}}>
                      <div className="card-header customCardHeader bg-primary text-white">
                        <div className="d-flex align-items-center gap-3 flex-shrink-0 patientInfoMain">
                          <h5 className="mb-0">{selectedPatient.patientName}</h5>
                          <div className="d-flex gap-3 align-items-center patientInfo">
                            <div>
                              <i className="fa fa-user-circle"></i>
                              <span style={{ fontSize: '0.8rem' }}>{selectedPatient.ageGender}</span>
                            </div>
                            <div>
                              <i className="fa fa-clipboard"></i>
                              <span style={{ fontSize: '0.8rem' }}>{selectedPatient.admissionNo}</span>
                            </div>
                            <div>
                              <i className="fa fa-calendar"></i>
                              <span style={{ fontSize: '0.8rem' }}>{formatDateForDisplay(selectedPatient.admissionDate)} {selectedPatient.admissionTime}</span>
                            </div>
                            <div>
                              <i className="icofont-wall-clock"></i>
                              <span style={{ fontSize: '0.8rem' }}>DAY {selectedPatient.currentDay}</span>
                            </div>
                            <div>
                              <i className="fa fa-bed"></i>
                              <span style={{ fontSize: '0.8rem' }}>{selectedPatient.bedNo}</span>
                            </div>
                            <div>
                              <i className="fa fa-stethoscope"></i>
                              <span style={{ fontSize: '0.8rem' }}>Dr. {selectedPatient.doctorName}</span>
                            </div>
                            <div>
                              <i className="fa fa-flask"></i>
                              <span style={{ fontSize: '0.8rem' }}>Dx: {patientDiagnoses || selectedPatient.diagnosis || "Not specified"}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="">
                        {/* Case Sheet Tabs Bar */}
                        {loadingAssessment ? (
                          <div className="d-flex justify-content-center align-items-center py-5 w-100" style={{ minHeight: "200px" }}>
                            <div className="text-center">
                              <div className="spinner-border text-primary" role="status">
                                <span className="visually-hidden">Loading...</span>
                              </div>
                              <div className="mt-2 text-muted fw-bold">Loading assessment status...</div>
                            </div>
                          </div>
                        ) : (
                          <>

                            <div className="borderBottom p-2">
                              <div className="d-flex flex-wrap gap-1 wardTabs">
                                {caseSheetTabs.map((tab) => {
                                  const isTabDisabled = !isAssessmentSubmitted && tab !== "Admission Details" && tab !== "IPD Initial Assessment";
                                  return (
                                    <button
                                      key={tab}
                                      className={`btn btn-sm text-dark ${activeTab === tab ? 'btn-primary active' : 'btn-outline-warning'}`}
                                      onClick={() => !isTabDisabled && setActiveTab(tab)}
                                      disabled={isTabDisabled}
                                      style={{
                                        opacity: isTabDisabled ? 0.5 : 1,
                                        cursor: isTabDisabled ? "not-allowed" : "pointer"
                                      }}
                                    >
                                      {tab}
                                    </button>
                                  )
                                })}
                              </div>
                            </div>

                            {/* Tab Content */}
                            <div className="">
                              <div className="card-body" style={{padding: "12px"}}>
                                <div className="subTitle">
                                  <h4>{activeTab}</h4>
                                </div>
                                {/* ------------------ */}

                                {activeTab === "Clinical Dashboard" && (
                                  <ClinicalDashboard selectedPatient={selectedPatient} />
                                )}

                                {activeTab === "Admission Details" && (
                                  <AdmissionDetails selectedPatient={selectedPatient} />
                                )}

                                {activeTab === "Blood / Transfusion" && (
                                  <BloodTransfusion
                                    selectedPatient={selectedPatient}
                                    selectedWard={selectedWard}
                                  />

                                )}
                                {activeTab === "OT Details" && (
                                  <OTDetails selectedPatient={selectedPatient} selectedWard={selectedWard} />
                                )}

                                {activeTab === "Patient Consent" && (
                                  <PatientConsentForm selectedPatient={selectedPatient} />
                                )}

                                {/* 
{activeTab === "OT Details" && (
  <OTDetails selectedPatient={selectedPatient} selectedWard={selectedWard} />
)} */}


                                {activeTab === "Shift Handover" && (
                                  <ShiftHandover selectedPatient={selectedPatient} />
                                )}


                                {activeTab === "IPD Initial Assessment" && (
                                  <IPDInitialAssessment
                                    selectedPatient={selectedPatient}
                                    onAssessmentSubmit={() => setIsAssessmentSubmitted(true)}
                                  />
                                )}

                                {activeTab === "Medication / MAR" && (
                                  <MedicationModule selectedPatient={selectedPatient} />
                                )}

                                {activeTab === "Doctor Visit / Case Notes" && (
                                  <DoctorVisitCaseNotes selectedPatient={selectedPatient} />
                                )}

                                {activeTab === "Ward / Bed Transfer" && (
                                  <BedTransfer selectedPatient={selectedPatient} selectedWard={selectedWard} />
                                )}

                                {activeTab === "Vitals & Monitoring" && (
                                  <VitalsandMonitoring selectedPatient={selectedPatient} />
                                )}

                                {activeTab === "Investigations / Orders" && (
                                  <InvestigationOrderandTracking selectedPatient={selectedPatient} />
                                )}

                                {activeTab === "Diet" && (
                                  <DietOrderHistory selectedPatient={selectedPatient} />
                                )}

                                {activeTab === "Discharge" && (
                                  <DischargeFromWard selectedPatient={selectedPatient} />
                                )}

                                {activeTab === "Nursing Care / Procedures" && (
                                  <NursingCareModule selectedPatient={selectedPatient} />
                                )}

                                {/* Fallback for any undefined tabs */}
                                {activeTab !== "Clinical Dashboard" &&
                                  activeTab !== "IPD Initial Assessment" &&
                                  activeTab !== "Medication / MAR" &&
                                  activeTab !== "Doctor Visit / Case Notes" &&
                                  activeTab !== "Ward / Bed Transfer" &&
                                  activeTab !== "Vitals & Monitoring" &&
                                  activeTab !== "Investigations / Orders" &&
                                  activeTab !== "Diet" &&
                                  activeTab !== "Discharge" &&
                                  activeTab !== "Nursing Care / Procedures" && (
                                    <div>
                                    </div>
                                  )}
                              </div>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Status Legend */}
              {!selectedPatient && (
                <div className="row mt-4">
                  <div className="col-12">
                    <div className="card">
                      <div className="card-header bg-light">
                        <h6 className="mb-0">Ward Status Color Codes</h6>
                      </div>
                      <div className="card-body">
                        <div className="row g-3">
                          <div className="col-md-6 gridTwoCol">
                            <div className="d-flex align-items-center gap-3 mb-2">
                              <div style={{ width: "20px", height: "20px", backgroundColor: "#d4edda", border: "2px solid #28a745", borderRadius: "4px" }}></div>
                              <span><strong>VACANT</strong> - Light Green with Green Border</span>
                            </div>
                            <div className="d-flex align-items-center gap-3 mb-2">
                              <div style={{ width: "20px", height: "20px", backgroundColor: "#f8d7da", border: "2px solid #dc3545", borderRadius: "4px" }}></div>
                              <span><strong>NRW</strong> - Not Reported to Ward</span>
                            </div>
                            <div className="d-flex align-items-center gap-3 mb-2">
                              <div style={{ width: "20px", height: "20px", backgroundColor: "#cce5ff", border: "2px solid #007bff", borderRadius: "4px" }}></div>
                              <span><strong>RW</strong> - Reported to Ward</span>
                            </div>
                            <div className="d-flex align-items-center gap-3 mb-2">
                              <div style={{ width: "20px", height: "20px", backgroundColor: "#fff3cd", border: "2px solid #fd7e14", borderRadius: "4px" }}></div>
                              <span><strong>TRP</strong> - Transferred Patient</span>
                            </div>
                          </div>
                          <div className="col-md-6 gridTwoCol">
                            <div className="d-flex align-items-center gap-3 mb-2">
                              <div style={{ width: "20px", height: "20px", backgroundColor: "#d1ecf1", border: "2px solid #17a2b8", borderRadius: "4px" }}></div>
                              <span><strong>IOT</strong> - In Operation Theater</span>
                            </div>
                            <div className="d-flex align-items-center gap-3 mb-2">
                              <div style={{ width: "20px", height: "20px", backgroundColor: "#f8d7da", border: "2px solid #e83e8c", borderRadius: "4px" }}></div>
                              <span><strong>LR</strong> - In Labor Room</span>
                            </div>
                            <div className="d-flex align-items-center gap-3 mb-2">
                              <div style={{ width: "20px", height: "20px", backgroundColor: "#fff3cd", border: "2px solid #ffc107", borderRadius: "4px" }}></div>
                              <span><strong>RFD</strong> - Ready for Discharge</span>
                            </div>
                            <div className="d-flex align-items-center gap-3 mb-2">
                              <div style={{ width: "20px", height: "20px", backgroundColor: "#e2e3e5", border: "2px solid #17a2b8", borderRadius: "4px" }}></div>
                              <span><strong>DIP</strong> - Discharge In Process</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @media (min-width: 768px) {
          .col-xxl, .col-xl, .col-lg, .col-md {
            flex: 0 0 20%;
            max-width: 20%;
          }
        }
        @media (max-width: 767px) {
          .col-sm-6 {
            flex: 0 0 50%;
            max-width: 50%;
          }
        }
        .list-group-item.active {
          background-color: #e7f1ff;
          color: #0d6efd;
          border-color: #0d6efd;
        }
        .collapse-toggle-collapsed {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 24px;
          height: 24px;
          border-radius: 4px;
          cursor: pointer;
        }
        .icofont-rounded-down{
          margin-top: -3px;
        }
        .customIcon .icofont-rounded-down::before {
          content: "⌵";
          font-family: Arial, sans-serif;
          font-size: 14px;
          font-weight: 700;
        }
        .patientListDropdown{
          font-weight: 700;
          border: solid 1px rgb(0 0 0/0.15);
          display: flex;
          align-items: center;
          gap: 5px;
          border-radius: 0px 4px 4px 0;
        }
        .card .cardHeader{
          background-color: #5b5b5b !important;
          padding: 0px;
        }
        .card .cardHeader button{
          display: flex;
          width: 100%;
          justify-content: space-between;
          border: 0;
          background: none;
          color: #fff;
          font-weight: 600;
          font-weight: 700;
          padding: 0;
          padding: 10px;
        }
        .card .cardHeader button:hover{
          background: rgb(0 0 0/0.08);
        }
        .listTabGroup button{
          padding: 10px 8px;
          border-top: solid 1px rgb(255 255 255/0.2) !important;
        }
        .listTabGroup button h4{
          font-size: 12px !important;
          line-height: 1.2;
          margin-bottom: 0px
        }
        .listTabGroup button span{
          display: block;
          font-size: 10px;
          line-height: normal;
        }

        .listTabGroup button.active{
          background-color: #448AFF !important;
        }

        .listTabGroup button.active h4{
          color: #fff;
        }
        .listTabGroup button.active span{
          color: rgb(255 255 255/0.90) !important;
        }
        .forCardHeight .card{
          height: 100%;
        }
        .topBtnGroup .btn-outline-danger{
          color:#FFBCC5;
          border: 1px solid #FF6B81;
        }
        .topBtnGroup .btn-outline-warning{
          color: #FFD43B;
          border: 1px solid #FFD43B;
       }
       .topBtnGroup .btn-outline-warning:hover{
          color:#000;
       }
        .topBtnGroup .btn-outline-success{
          color: #42DDAA;
          border: 1px solid #42DDAA;
        }
        .btnCloseIn{
          background: none;
          border-radius: 30px;
          width: 30px;
          height: 30px;
          border: 1px solid #fff;
          font-size: 15px;
          color: #fff;
          padding: 0;
          display: flex;
          justify-content: center;
          align-items: center;
        }
        .btnCloseIn:hover{
          border: 1px solid #FC5A69;
          background: #FC5A69;
        }
        .gridTwoCol{
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          }
          .card .customCardHeader{
            background-color: #565656 !important;
            padding: 8px 10px;
          }
          .borderBottom{
          border-bottom:solid 2px rgb(0 0 0/0.20);
          }
      `}</style>
    </div>
  )
}

export default WardManagement