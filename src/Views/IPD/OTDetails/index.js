import { useState, useEffect, useCallback, useRef } from "react"
import Swal from "sweetalert2"
import { formatDateForDisplay, formatDateTimeForDisplay } from "../../../utils/dateUtils"
import { getRequest, putRequest } from "../../../service/apiService"

import {
  MAS_ANAESTHESIA_TYPE,
  MAS_ASA_GRADE,
  OT_BOOKING_HISTORY,
  OT_TEAM_MEMBER,
  SENT_TO_OT,
  SURGERY_ANAESTHESIA,
} from "../../../config/apiConfig"
import SurgeryRequestTrackingTab from "./tabs/SurgeryRequestTrackingTab"
import PendingforReceivingTab from "./tabs/PendingforReceivingTab"
import SurgeryHistory from "../../OperationTheatre/SurgeryHistory"


// ─── STATUS FLOW ─────────────────────────────────────────────
// Scheduled → Sent to OT → Received in OT → In Recovery / PACU → Sent to Ward/ICU → Reported to Ward

const OT_STATUS = {
  SCHEDULED: "Scheduled",
  SENT_TO_OT: "Sent to OT",
  RECEIVED_IN_OT: "Received in OT",
  IN_RECOVERY: "In Recovery / PACU",
  SENT_TO_WARD: "Sent to Ward/ICU",
  REPORTED_TO_WARD: "Reported to Ward"
}

const TABS = [
  { key: "currentOt", label: "Current OT Request" },
  { key: "requestTracking", label: "Surgery Request Tracking" },
  { key: "otPending", label: "Pending for Receiving" },
  { key: "otHistory", label: "Surgery History" },
];

const OTDetails = ({ selectedPatient, selectedWard }) => {
  // ─── OT BOOKING DATA (Dynamic API) ───────────────────────
  const [bookingData, setBookingData] = useState(null)
  const [loadingBooking, setLoadingBooking] = useState(false)
  const [isSendingToOT, setIsSendingToOT] = useState(false)

  // ─── SURGERY ANAESTHESIA DATA (Dynamic API) ──────────────
  const [anaesthesiaResponse, setAnaesthesiaResponse] = useState(null)
  const [loadingAnaesthesia, setLoadingAnaesthesia] = useState(false)
  const [teamMembers, setTeamMembers] = useState([])
  const [anaesthesiaTypes, setAnaesthesiaTypes] = useState([])
  const [asaGrades, setAsaGrades] = useState([])
  const [activeTab, setActiveTab] = useState("currentOt");
  const [raiseOtRequest, setRaiseOtRequest] = useState(false);

  useEffect(() => {
    const fetchMasters = async () => {
      const [typesRes, gradesRes] = await Promise.allSettled([
        getRequest(`${MAS_ANAESTHESIA_TYPE}/getAll/1`),
        getRequest(`${MAS_ASA_GRADE}/getAll/1?page=0&size=50`),
      ])

      if (typesRes.status === "fulfilled" && Array.isArray(typesRes.value?.response)) {
        setAnaesthesiaTypes(
          typesRes.value.response.filter(
            (item) => String(item.status || "Y").toUpperCase() === "Y"
          )
        )
      }

      if (gradesRes.status === "fulfilled") {
        const items = Array.isArray(gradesRes.value?.response?.content)
          ? gradesRes.value.response.content
          : Array.isArray(gradesRes.value?.response)
            ? gradesRes.value.response
            : []
        setAsaGrades(
          items.filter((item) => String(item.status || "Y").toUpperCase() === "Y")
        )
      }
    }

    fetchMasters()
  }, [])

  const fetchBookingHistory = useCallback(async () => {
    const patientId = selectedPatient?.patientId || selectedPatient?.id
    if (!patientId) {
      setBookingData(null)
      setAnaesthesiaResponse(null)
      setTeamMembers([])
      setLoadingBooking(false)
      return
    }

    try {
      setLoadingBooking(true)
      const res = await getRequest(
        `${OT_BOOKING_HISTORY}?patientId=${patientId}&ipd=true&page=0&size=10`
      )
      const content =
        res?.response?.content ||
        (Array.isArray(res?.response) ? res.response : [])
      if (content && content.length > 0) {
        // Top data (latest booking)
        setBookingData(content[0])
      } else {
        setBookingData(null)
        setAnaesthesiaResponse(null)
        setTeamMembers([])
      }
    } catch (error) {
      console.error("Error fetching OT booking history:", error)
      setBookingData(null)
      setAnaesthesiaResponse(null)
      setTeamMembers([])
    } finally {
      setLoadingBooking(false)
    }
  }, [selectedPatient?.patientId, selectedPatient?.id])

  useEffect(() => {
    fetchBookingHistory()
  }, [fetchBookingHistory])

  const anaesthesiaRequestRef = useRef(0)

  const fetchSurgeryAnaesthesia = useCallback(async (otBookingId) => {
    const requestId = ++anaesthesiaRequestRef.current
    if (!otBookingId) {
      setAnaesthesiaResponse(null)
      setTeamMembers([])
      return
    }

    setLoadingAnaesthesia(true)
    try {
      const [anaesthesiaRes, teamRes] = await Promise.allSettled([
        getRequest(`${SURGERY_ANAESTHESIA}/${otBookingId}`),
        getRequest(`${OT_TEAM_MEMBER}?otBookingId=${otBookingId}`),
      ])

      if (anaesthesiaRequestRef.current !== requestId) return

      if (anaesthesiaRes.status === "fulfilled" && anaesthesiaRes.value?.response) {
        setAnaesthesiaResponse(anaesthesiaRes.value.response)
      } else {
        if (
          anaesthesiaRes.status === "rejected" &&
          anaesthesiaRes.reason?.status !== 404
        ) {
          console.error("Error fetching surgery anaesthesia:", anaesthesiaRes.reason)
        }
        setAnaesthesiaResponse(null)
      }

      if (teamRes.status === "fulfilled" && teamRes.value?.response) {
        const resp = teamRes.value.response
        const list = Array.isArray(resp.teamMembers)
          ? resp.teamMembers
          : Array.isArray(resp)
            ? resp
            : []
        setTeamMembers(list)
      } else {
        setTeamMembers([])
      }
    } finally {
      if (anaesthesiaRequestRef.current === requestId) {
        setLoadingAnaesthesia(false)
      }
    }
  }, [])

  useEffect(() => {
    if (bookingData?.otBookingId) {
      fetchSurgeryAnaesthesia(bookingData.otBookingId)
    } else {
      setAnaesthesiaResponse(null)
      setTeamMembers([])
    }
  }, [bookingData?.otBookingId, fetchSurgeryAnaesthesia])

  // Derive display values from dynamic booking data
  const otRoom = bookingData?.otName || "-"
  const surgeryName =
    bookingData?.surgeries?.map((s) => s.surgeryName).filter(Boolean).join(", ") ||
    bookingData?.surgeryName ||
    "-"
  const surgeryType =
    bookingData?.surgeries?.map((s) => s.surgeryTypeName).filter(Boolean).join(", ") ||
    bookingData?.surgeryTypeName ||
    bookingData?.departmentName ||
    "-"
  const majorMinor =
    bookingData?.surgeries?.map((s) => s.surgeryLevel).filter(Boolean).join(", ") ||
    bookingData?.surgeryLevel ||
    "-"
  const surgeon =
    bookingData?.surgeonName ||
    bookingData?.primarySurgeon ||
    "-"
  const priority = bookingData?.priority || "-"
  const surgeryDate =
    bookingData?.preferredDate
      ? formatDateForDisplay(bookingData.preferredDate)
      : bookingData?.bookedDate
        ? formatDateForDisplay(bookingData.bookedDate)
        : "-"
  const scheduledTime =
    bookingData?.preferredStartTime && bookingData?.preferredEndTime
      ? `${bookingData.preferredStartTime} - ${bookingData.preferredEndTime}`
      : bookingData?.preferredStartTime || "-"
  const otStatus =
    bookingData?.statusName ||
    bookingData?.bookingStatus ||
    "-"

  // Derive Pre-Anaesthesia display values from surgeryAnaesthesia API
  const anaesthesiaInfo = anaesthesiaResponse?.anaesthesia || null
  const executionInfo = anaesthesiaResponse?.execution || null

  const resolveTeamMemberName = (userId) => {
    if (!userId) return "-"
    const match = teamMembers.find(
      (m) => Number(m.userId || m.id) === Number(userId)
    )
    return match ? (match.userFullName || match.userName || match.name || `User #${userId}`) : `User #${userId}`
  }

  const anaesthesiaTypeName = anaesthesiaInfo?.anaesthesiaTypeId
    ? anaesthesiaTypes.find(
      (t) => Number(t.anaesthesiaTypeId) === Number(anaesthesiaInfo.anaesthesiaTypeId)
    )?.anaesthesiaTypeName ||
    anaesthesiaInfo.anaesthesiaTypeName ||
    `Type #${anaesthesiaInfo.anaesthesiaTypeId}`
    : "-"

  const matchedAsaGrade = anaesthesiaInfo?.asaGradeId
    ? asaGrades.find((g) => Number(g.gradeId) === Number(anaesthesiaInfo.asaGradeId))
    : null
  const asaGradeLabel = anaesthesiaInfo?.asaGradeId
    ? matchedAsaGrade
      ? `${matchedAsaGrade.gradeName || matchedAsaGrade.gradeCode}${matchedAsaGrade.description ? ` - ${matchedAsaGrade.description}` : ""}`
      : anaesthesiaInfo.asaGradeName || `ASA ${anaesthesiaInfo.asaGradeId}`
    : "-"

  const anaesthetistName = anaesthesiaInfo?.anaesthetistId
    ? anaesthesiaInfo.anaesthetistName || resolveTeamMemberName(anaesthesiaInfo.anaesthetistId)
    : "-"
  const assistantAnaesthetistName = anaesthesiaInfo?.assistantAnaesthetistId
    ? anaesthesiaInfo.assistantAnaesthetistName ||
    resolveTeamMemberName(anaesthesiaInfo.assistantAnaesthetistId)
    : "-"

  // Only enabled when OT Status is Scheduled
  const isScheduled =
    Boolean(bookingData) &&
    (String(otStatus).trim().toLowerCase() === "scheduled" ||
      bookingData?.bookingStatusId === 3)

  // ─── OT PREPARATION FORM ─────────────────────────────────
  const [preparation, setPreparation] = useState({
    npoSinceDate: "",
    npoSinceTime: "",
    consentAvailable: "",
    patientPrepared: "",
    preOpMedication: "",
    remarks: ""
  })
  const [preparationSaved, setPreparationSaved] = useState(false)

  const handlePreparationChange = (field, value) => {
    setPreparation(prev => ({ ...prev, [field]: value }))
  }

  const handleSavePreparation = () => {
    if (!preparation.npoSinceDate || !preparation.consentAvailable || !preparation.patientPrepared || !preparation.preOpMedication) {
      Swal.fire({
        title: "Warning",
        text: "Please fill all required OT preparation fields.",
        icon: "warning"
      })
      return
    }
    setPreparationSaved(true)
    Swal.fire({
      title: "Success",
      text: "OT Preparation saved successfully.",
      icon: "success"
    })
  }

  // ─── EMERGENCY OVERRIDE ───────────────────────────────────
  const [isEmergency] = useState(false)
  const [overrideReason, setOverrideReason] = useState("")

  // ─── PATIENT MOVEMENT / AUDIT TRAIL ──────────────────────
  const [, setCurrentStatus] = useState(OT_STATUS.SCHEDULED)
  const [movementHistory, setMovementHistory] = useState([])

  const addHistory = (event, by, details) => {
    const now = new Date().toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
    setMovementHistory(prev => [...prev, { event, by, dateTime: now, details }])
  }

  const handleSendToOT = () => {
    const otBookingId = bookingData?.otBookingId
    if (!otBookingId) {
      Swal.fire({
        title: "Warning",
        text: "OT Booking ID not found.",
        icon: "warning",
      })
      return
    }

    const fromWardBed = `${selectedWard?.wardName || selectedPatient?.ward || "Ward"} / ${selectedPatient?.bedNo || ""}`
    const destinationOT = otRoom || "Operation Theatre"

    Swal.fire({
      title: "Send Patient to OT?",
      html: `Destination: <b>${destinationOT}</b><br/>From: <b>${fromWardBed}</b>`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Send to OT",
      cancelButtonText: "Cancel",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          setIsSendingToOT(true)
          const url = `${SENT_TO_OT}?otBookingId=${encodeURIComponent(
            otBookingId
          )}&status=SENT_TO_OT`
          const res = await putRequest(url, {})

          if (
            res?.status === 200 ||
            res?.status === 201 ||
            res?.statuss === "success" ||
            res?.message === "success" ||
            res?.response
          ) {
            setCurrentStatus(OT_STATUS.SENT_TO_OT)
            addHistory(
              "Sent to OT",
              "Nurse",
              `From ${fromWardBed} to ${destinationOT}. Status updated to SENT_TO_OT.`
            )

            // Update status locally so button disables immediately
            setBookingData((prev) =>
              prev
                ? {
                  ...prev,
                  statusName: "Sent to OT",
                  status: "SENT_TO_OT",
                  bookingStatusId: 4,
                }
                : prev
            )

            Swal.fire({
              title: "Success",
              text: "Patient sent to OT successfully.",
              icon: "success",
            })

            fetchBookingHistory()
          } else {
            Swal.fire({
              title: "Error",
              text: res?.message || "Failed to send patient to OT.",
              icon: "error",
            })
          }
        } catch (error) {
          console.error("Error sending patient to OT:", error)
          Swal.fire({
            title: "Error",
            text:
              error?.message ||
              "Failed to send patient to OT. Please try again.",
            icon: "error",
          })
        } finally {
          setIsSendingToOT(false)
        }
      }
    })
  }

  const getStatusBadge = (status) => {
    const map = {
      [OT_STATUS.SCHEDULED]: "secondary",
      [OT_STATUS.SENT_TO_OT]: "warning",
      [OT_STATUS.RECEIVED_IN_OT]: "info",
      [OT_STATUS.IN_RECOVERY]: "primary",
      [OT_STATUS.SENT_TO_WARD]: "warning",
      [OT_STATUS.REPORTED_TO_WARD]: "success",
      Scheduled: "info",
      Booked: "info",
      Completed: "success",
      Cancelled: "danger",
      Rejected: "danger"
    }
    return map[status] || "secondary"
  };


  const renderOTDetailsTab = () => (
    <>
      <div>
        {/* ─── SURGERY / BOOKING (read-only) ─── */}
        <div className="mb-4">
          <div className="patient-header mb-0 d-flex justify-content-between align-items-center" style={{ borderBottom: "0" }}>
            <div className="h4Title">
              <h4>Surgery / Booking</h4>
              {bookingData?.bookingNo && (
                <p>Booking No: <strong> {bookingData.bookingNo}</strong></p>
              )}
            </div>
            <button type="button" className="btn btn-sm btn-primary" onClick={() => setRaiseOtRequest(true)}>+ Raise OT Request</button>
          </div>


          {loadingBooking ? (
            <div className="py-3 text-center text-muted">
              <span
                className="spinner-border spinner-border-sm me-2"
                role="status"
              />
              Loading booking details...
            </div>
          ) : !bookingData ? (
            <section className="patient-card">
              <div className="alert alert-info mb-0 py-3 text-center fw-semibold">
                <i className="fa fa-info-circle me-2" />
                OT Surgery Not Initiated
              </div>
            </section>
          ) : (
            <>

              <section className="patient-card">

                <div className="details-grid grid-col-3">

                  <div className="detail-item">
                    <span className="detail-label">Surgery</span>
                    <span className="detail-value">{surgeryName}</span>
                  </div>

                  <div className="detail-item">
                    <span className="detail-label">Surgery Type</span>
                    <span className="detail-value">{surgeryType}</span>
                  </div>

                  <div className="detail-item">
                    <span className="detail-label">Major / Minor</span>
                    <span className="detail-value">{majorMinor}</span>
                  </div>

                  <div className="detail-item">
                    <span className="detail-label">Surgeon</span>
                    <span className="detail-value">{surgeon}</span>
                  </div>

                  <div className="detail-item">
                    <span className="detail-label">OT</span>
                    <span className="detail-value">{otRoom}</span>
                  </div>

                  <div className="detail-item">
                    <span className="detail-label">Priority</span>
                    <span className="detail-value">{priority}</span>
                  </div>

                  <div className="detail-item">
                    <span className="detail-label">Surgery Date</span>
                    <span className="detail-value">{surgeryDate}</span>
                  </div>

                  <div className="detail-item">
                    <span className="detail-label">Scheduled Time</span>
                    <span className="detail-value" style={{ color: "#059669" }}>{scheduledTime}</span>
                  </div>

                  <div className="detail-item">
                    <span className="detail-label">OT Status</span>
                    {otStatus && otStatus !== "-" ? (
                      <span className={`badgeCustom badge bg-${getStatusBadge(otStatus)}`}>
                        {otStatus}
                      </span>
                    ) : (
                      "-"
                    )}
                  </div>
                </div>
              </section>


              {/* If multiple surgeries scheduled in the top booking */}
              {bookingData?.surgeries && bookingData.surgeries.length > 1 && (
                <div className="mt-3">
                  <label className="form-label small text-muted mb-1">
                    Surgeries List ({bookingData.surgeries.length})
                  </label>
                  <div className="table-responsive">
                    <table
                      className="table table-bordered table-sm mb-0"
                      style={{ fontSize: "0.8rem" }}
                    >
                      <thead className="table-light">
                        <tr>
                          <th style={{ width: "40px" }} className="text-center">
                            #
                          </th>
                          <th>Surgery Name</th>
                          <th>Surgery Type</th>
                          <th>Level</th>
                          <th className="text-center">Anesthesia Required</th>
                        </tr>
                      </thead>
                      <tbody>
                        {bookingData.surgeries.map((surg, idx) => (
                          <tr
                            key={
                              surg.otBookingRequestDtId ||
                              surg.surgeryId ||
                              idx
                            }
                          >
                            <td className="text-center">{idx + 1}</td>
                            <td className="fw-semibold">
                              {surg.surgeryName || "-"}
                            </td>
                            <td>{surg.surgeryTypeName || "-"}</td>
                            <td>{surg.surgeryLevel || "-"}</td>
                            <td className="text-center">
                              <span
                                className={`badge ${surg.anesthesiaRequired === "Y"
                                  ? "bg-warning text-dark"
                                  : "bg-secondary"
                                  }`}
                              >
                                {surg.anesthesiaRequired === "Y" ? "Yes" : "No"}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* ─── PRE-ANAESTHESIA (read-only) ─── */}
        <div className="mb-4">

          <section className="patient-card ">
            <div className="patient-header h4Title">
              <h4 className="mb-0">Pre-Anaesthesia</h4>
            </div>

            {loadingBooking || loadingAnaesthesia ? (
              <div className="py-3 text-center text-muted">
                <span
                  className="spinner-border spinner-border-sm me-2"
                  role="status"
                />
                Loading anaesthesia details...
              </div>
            ) : !bookingData || !anaesthesiaInfo ? (
              <div className="alert alert-info mb-0 py-3 text-center fw-semibold">
                <i className="fa fa-info-circle me-2" />
                Not Initiated
              </div>
            ) : (
              <div className="details-grid grid-col-3">
                <div className="detail-item">
                  <span className="detail-label">Anaesthesia Type</span>
                  <span className="detail-value">{anaesthesiaTypeName}</span>
                </div>

                <div className="detail-item">
                  <span className="detail-label">Anaesthetist</span>
                  <span className="detail-value">{anaesthetistName}</span>
                </div>

                <div className="detail-item">
                  <span className="detail-label">Assistant Anaesthetist</span>
                  <span className="detail-value">{assistantAnaesthetistName}</span>
                </div>

                <div className="detail-item">
                  <span className="detail-label">Execution Status</span>
                  <span className="detail-value">
                    {executionInfo?.executionStatus ? (
                      <span
                        className={`badgeCustom badge bg-${String(executionInfo.executionStatus).toUpperCase() === "COMPLETED"
                          ? "success"
                          : "primary"
                          }`}
                      >
                        {executionInfo.executionStatus}
                      </span>
                    ) : (
                      "-"
                    )}
                  </span>
                </div>

                <div className="detail-item">
                  <span className="detail-label">ASA Grade</span>
                  <span className="detail-value">{asaGradeLabel}</span>
                </div>

                <div className="detail-item">
                  <span className="detail-label">Airway Management</span>
                  <span className="detail-value">{anaesthesiaInfo.airwayManagement || "-"}</span>
                </div>

                <div className="detail-item">
                  <span className="detail-label">Anaesthesia Start</span>
                  <span className="detail-value">
                    {anaesthesiaInfo.anaesthesiaStartDatetime
                      ? formatDateTimeForDisplay(anaesthesiaInfo.anaesthesiaStartDatetime, "-")
                      : "-"}
                  </span>
                </div>

                <div className="detail-item">
                  <span className="detail-label">Anaesthesia End</span>
                  <span className="detail-value">
                    {anaesthesiaInfo.anaesthesiaEndDatetime
                      ? formatDateTimeForDisplay(anaesthesiaInfo.anaesthesiaEndDatetime, "-")
                      : "-"}
                  </span>
                </div>

                <div className="detail-item">
                  <span className="detail-label">Complication</span>
                  <span className="detail-value">
                    {String(anaesthesiaInfo.complication || "N").toUpperCase() === "Y"
                      ? anaesthesiaInfo.complicationRemarks
                        ? `Yes (${anaesthesiaInfo.complicationRemarks})`
                        : "Yes"
                      : "No"}
                  </span>
                </div>

                <div className="detail-item">
                  <span className="detail-label">Pre-Induction BP</span>
                  <span className="detail-value">{anaesthesiaInfo.preInductionBp || "-"}</span>
                </div>

                <div className="detail-item">
                  <span className="detail-label">Pre-Induction Pulse</span>
                  <span className="detail-value">
                    {anaesthesiaInfo.preInductionPulse !== null &&
                      anaesthesiaInfo.preInductionPulse !== undefined
                      ? `${anaesthesiaInfo.preInductionPulse} /min`
                      : "-"}
                  </span>
                </div>

                <div className="detail-item">
                  <span className="detail-label">Pre-Induction SpO2</span>
                  <span className="detail-value">
                    {anaesthesiaInfo.preInductionSpo2 !== null &&
                      anaesthesiaInfo.preInductionSpo2 !== undefined
                      ? `${anaesthesiaInfo.preInductionSpo2}%`
                      : "-"}
                  </span>
                </div>

                <div className="detail-item col-span-3">
                  <span className="detail-label">Anaesthesia Notes</span>
                  <span className="detail-value">{anaesthesiaInfo.anaesthesiaNotes || "-"}</span>
                </div>
              </div>
            )}
          </section>

        </div>

        {/* ─── OT PREPARATION (editable) ─── */}
        <div className="card">
          <div className="subTitle mb-0">
            <h4>OT Preparation</h4>
          </div>
          <div className="card-body">
            <div className="row g-3">
              <div className="col-md-3">
                <label className="form-label">
                  NPO Since Date <span className="text-danger">*</span>
                </label>
                <input
                  type="date"
                  className="form-control form-control-sm"
                  value={preparation.npoSinceDate}
                  onChange={(e) =>
                    handlePreparationChange("npoSinceDate", e.target.value)
                  }
                  disabled={preparationSaved}
                />
              </div>
              <div className="col-md-3">
                <label className="form-label">
                  NPO Since Time <span className="text-danger">*</span>
                </label>
                <input
                  type="time"
                  className="form-control form-control-sm"
                  value={preparation.npoSinceTime}
                  onChange={(e) =>
                    handlePreparationChange("npoSinceTime", e.target.value)
                  }
                  disabled={preparationSaved}
                />
              </div>
              <div className="col-md-3">
                <label className="form-label">
                  Consent Available <span className="text-danger">*</span>
                </label>
                <select
                  className="form-select form-select-sm"
                  value={preparation.consentAvailable}
                  onChange={(e) =>
                    handlePreparationChange("consentAvailable", e.target.value)
                  }
                  disabled={preparationSaved}
                >
                  <option value="">Select</option>
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                </select>
              </div>
              <div className="col-md-3">
                <label className="form-label">
                  Patient Prepared <span className="text-danger">*</span>
                </label>
                <select
                  className="form-select form-select-sm"
                  value={preparation.patientPrepared}
                  onChange={(e) =>
                    handlePreparationChange("patientPrepared", e.target.value)
                  }
                  disabled={preparationSaved}
                >
                  <option value="">Select</option>
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                </select>
              </div>
              <div className="col-md-3">
                <label className="form-label">
                  Pre-Op Medication <span className="text-danger">*</span>
                </label>
                <select
                  className="form-select form-select-sm"
                  value={preparation.preOpMedication}
                  onChange={(e) =>
                    handlePreparationChange("preOpMedication", e.target.value)
                  }
                  disabled={preparationSaved}
                >
                  <option value="">Select</option>
                  <option value="Given">Given</option>
                  <option value="Not Given">Not Given</option>
                  <option value="N/A">N/A</option>
                </select>
              </div>
              <div className="col-md-9">
                <label className="form-label">Remarks</label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Optional remarks"
                  value={preparation.remarks}
                  onChange={(e) =>
                    handlePreparationChange("remarks", e.target.value)
                  }
                  disabled={preparationSaved}
                />
              </div>
              <div className="d-flex justify-content-end align-items-center gap-2">
                <button className="btn btn-success" onClick={handleSavePreparation} disabled={preparationSaved}>
                  {preparationSaved ? "Preparation Saved" : "Save Preparation"}
                </button>
                <button
                  type="button"
                  className="btn btn-primary fw-semibold"
                  disabled={!isScheduled || isSendingToOT}
                  onClick={handleSendToOT}
                  title={
                    !isScheduled
                      ? "Available only when OT Status is Scheduled"
                      : "Send patient to OT"
                  }
                >
                  {isSendingToOT ? (
                    <>
                      <span
                        className="spinner-border spinner-border-sm me-1"
                        role="status"
                      />
                      Sending to OT...
                    </>
                  ) : (
                    <>
                      <i className="fa fa-paper-plane-o me-1"></i>
                      Send to OT
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ─── EMERGENCY OVERRIDE ─── */}
        {isEmergency && (
          <div className="row mb-4">
            <div className="col-md-6">
              <label className="form-label small fw-bold">
                Override Reason <span className="text-danger">*</span>
              </label>
              <textarea
                className="form-control form-control-sm"
                rows={2}
                placeholder="Enter reason for overriding readiness checks..."
                value={overrideReason}
                onChange={(e) => setOverrideReason(e.target.value)}
              />
            </div>
          </div>
        )}

        {/* ─── MOVEMENT / AUDIT TRAIL ─── */}
        {movementHistory.length > 0 && (
          <div className="mt-4">
            <h6 className="fw-bold border-bottom pb-1 mb-3">
              Movement / Audit Trail
            </h6>
            <div className="table-responsive">
              <table
                className="table table-bordered table-sm"
                style={{ fontSize: "0.72rem" }}
              >
                <thead className="table-light">
                  <tr>
                    <th>Event</th>
                    <th>By</th>
                    <th>Date/Time</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {movementHistory.map((h, idx) => (
                    <tr key={idx}>
                      <td>{h.event}</td>
                      <td>{h.by}</td>
                      <td>{h.dateTime}</td>
                      <td>{h.details}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* ============================= */}
      {/* Raise OT Request Modal */}
      {raiseOtRequest && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
          <div className="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable" style={{ maxWidth: "992px" }}>
            <div className="modal-content">
              <div className="modal-header">
                <h4 className="modal-title">OT Request</h4>
                <button type="button" className="btn-close" onClick={() => setRaiseOtRequest(false)}></button>
              </div>
              <div className="modal-body">

                <div className="card mb-4">
                  <div className="subTitle mb-0">
                    <h4>Patient Details</h4>
                  </div>
                  <div className="card-body">
                    <div className="row mb-2">
                      <div className="col-md-3 mb-3">
                        <label className="form-label">UHID</label>
                        <input type="text" className="form-control" placeholder="8882839119T2" />
                      </div>
                      <div className="col-md-3 mb-3">
                        <label className="form-label">Patient Name</label>
                        <input type="text" className="form-control" placeholder="Ajit  Kumar Pandey" />
                      </div>
                      <div className="col-md-3 mb-3">
                        <label className="form-label">Age / Gender</label>
                        <input type="text" className="form-control" placeholder="30Y 7M 8D / Male" />
                      </div>
                      <div className="col-md-3 mb-3">
                        <label className="form-label">Mobile No.</label>
                        <input type="text" className="form-control" placeholder="8882839119" minLength={10} maxLength={10} />
                      </div>
                      <div className="col-md-3 mb-3">
                        <label className="form-label">Admission No.</label>
                        <input type="text" className="form-control" placeholder="ADM/26-27/33" />
                      </div>
                      <div className="col-md-3 mb-3">
                        <label className="form-label">Ward / Bed</label>
                        <input type="text" className="form-control" placeholder="Gastroenterology / GT01-05" />
                      </div>
                      <div className="col-md-3 mb-3">
                        <label className="form-label">Consultant</label>
                        <input type="text" className="form-control" placeholder="Pratap Kumar Singh" />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="card mb-4">
                  <div className="subTitle mb-0">
                    <h4>Surgery Details</h4>
                  </div>
                  <div className="card-body">
                    <div className="row mb-2-">
                      <div className="col-md-3 mb-3">
                        <label className="form-label">Surgery Type <span className="text-danger">*</span></label>
                        <select className="form-select">
                          <option value="0">Select Surgery Type</option>
                          <option value="1"></option>
                        </select>
                      </div>
                      <div className="col-md-3 mb-3">
                        <label className="form-label">Surgery <span className="text-danger">*</span></label>
                        <select className="form-select">
                          <option value="0">Select Surgery</option>
                          <option value="1"></option>
                        </select>
                      </div>
                      <div className="col-md-3 mb-3">
                        <label className="form-label">Major / Minor</label>
                        <input type="text" className="form-control" placeholder="" />
                      </div>
                      <div className="col-md-3 mb-3">
                        <label className="form-label">Diagnosis <span className="text-danger">*</span></label>
                        <input type="text" className="form-control" placeholder="" />
                      </div>
                      <div className="col-md-3 mb-3">
                        <label className="form-label">Department  <span className="text-danger">*</span></label>
                        <select className="form-select">
                          <option value="0">Select Department</option>
                          <option value="1"></option>
                        </select>
                      </div>
                      <div className="col-md-3 mb-3">
                        <label className="form-label">Primary Surgeon <span className="text-danger">*</span></label>
                        <select className="form-select">
                          <option value="0">Select Surgeon</option>
                          <option value="1"></option>
                        </select>
                      </div>
                      <div className="col-md-3 mb-3">
                        <label className="form-label">Priority <span className="text-danger">*</span></label>
                        <select className="form-select">
                          <option value="0">Select</option>
                          <option value="1"></option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="card mb-4">
                  <div className="subTitle mb-0">
                    <h4>Preferred OT Schedule & Remarks</h4>
                  </div>
                  <div className="card-body">
                    <div className="row mb-2-">
                      <div className="col-md-3 mb-3">
                        <label className="form-label">Preferred Date <span className="text-danger">*</span></label>
                        <input type="date" className="form-control" placeholder="" />
                      </div>
                      <div className="col-md-3 mb-3">
                        <label className="form-label">Preferred OT <span className="text-danger">*</span></label>
                        <select className="form-select">
                          <option value="0">Select OP</option>
                          <option value="1"></option>
                        </select>
                      </div>
                      <div className="col-md-3 mb-3">
                        <label className="form-label">Preferred Start <span className="text-danger">*</span></label>
                        <input type="time" className="form-control" placeholder="" />
                      </div>
                      <div className="col-md-3 mb-3">
                        <label className="form-label">Preferred End <span className="text-danger">*</span></label>
                        <input type="date" className="form-control" placeholder="" />
                      </div>
                      <div className="col-md-3 mb-3">
                        <label className="form-label">Duration (m) <span className="text-danger">*</span></label>
                        <input type="text" className="form-control" placeholder="" />
                      </div>
                      <div className="col-md-9">
                        <label className="form-label">Special Instructions / Remarks</label>
                        <textarea className="form-control" placeholder="Any special instructions for the OT team..."></textarea>
                      </div>
                    </div>
                  </div>
                </div>

              </div>
              <div className="modal-footer justify-content-end gap-2">
                <button type="button" className="btn btn-secondary" onClick={() => setRaiseOtRequest(false)}>Cancel</button>
                <button type="button" className="btn btn-primary">Submit OT Request</button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>
        {`
          .badgeCustom {
            align-self: flex-start;
            font-size: 11px;
            font-weight: 600;
            border-radius: 30px;
            padding: 4px 10px;
          }
          .h4Title h4{
            font-size:14px !important;
          }
          .h4Title p{
            font-weight:600;
          }
          .h4Title p strong{
            font-weight:700;
          }
          .listStyle {
            display: flex;
            align-items: center;
            gap: 40px;
            padding: 0;
            font-size:12px;
            color: rgb(0 0 0/0.70);
            padding-left:15px
          }
          .listStyle li::marker {
            font-size: 16px;
            color: rgb(0 0 0/0.70);
          }
        `}
      </style>
    </>
  );


  // ============================================================
  // RENDER: TAB CONTENT
  // ============================================================
  const renderTabOtSurgery = () => {
    switch (activeTab) {
      case "currentOt": return renderOTDetailsTab();
      case "requestTracking":
        return (
          <SurgeryRequestTrackingTab
            inpatientId={selectedPatient?.inpatientId ?? selectedPatient?.ipdPatientId}
            selectedPatient={selectedPatient}
          />
        );
      case "otPending":
        return (
          <PendingforReceivingTab
            inpatientId={selectedPatient?.inpatientId ?? selectedPatient?.ipdPatientId}
            selectedPatient={selectedPatient}
          />
        );
      case "otHistory":
        return (
          <SurgeryHistory
            inpatientId={selectedPatient?.inpatientId ?? selectedPatient?.ipdPatientId}
            hideFilters
          />
        );
      default: return null;
    }
  };

  return (
    <>
      <div className="tab-container">
        {/* Tab Navigation */}
        <ul className="nav nav-tabs">
          {TABS.map((tab) => {
            return (
              <li className="nav-item" key={tab.key}>
                <button type="button" className={`nav-link ${activeTab === tab.key ? "active" : ""}`} onClick={() => setActiveTab(tab.key)}>
                  {tab.label}
                </button>
              </li>
            );
          })}
        </ul>
        {/* Tab Content */}
        <div className="tab-content-panel" >{renderTabOtSurgery()}</div>
      </div>
    </>
  )
}

export default OTDetails;