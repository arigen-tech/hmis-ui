import { useState, useEffect, useCallback, useRef } from "react"
import Swal from "sweetalert2"
import { formatDateForDisplay, formatDateTimeForDisplay } from "../../../utils/dateUtils"
import { getRequest, postRequest, putRequest } from "../../../service/apiService"

import {
  DOCTOR_BY_SPECIALITY,
  FILTER_OPD_DEPT,
  GET_ALL_ACT_MAS_DEPT_FOR_DROPDOWN_END_URL,
  GET_IP_DIAGNOSIS_ENTRY,
  MAS_ANAESTHESIA_TYPE,
  MAS_ASA_GRADE,
  MAS_OPERATION_THEATRE_GET_ALL,
  MAS_SURGERY_BY_SURGERY_TYPE,
  MAS_SURGERY_TYPE_GET_ALL,
  OT_BOOKING_HISTORY,
  OT_TEAM_MEMBER,
  REQUEST_PARAM_DEPARTMENT_TYPE_CODE,
  SAVE_OT_REQUEST,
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

  // ─── RAISE OT REQUEST STATE (same as OTRequestFromIPD) ───
  const [otRequestForm, setOtRequestForm] = useState({
    departmentId: "",
    surgeryType: "",
    surgery: "",
    majorMinor: "",
    diagnosis: "",
    primarySurgeon: "",
    priority: "Elective",
    preferredDate: "",
    preferredOT: "",
    preferredStartTime: "",
    preferredEndTime: "",
    expectedDuration: "",
    specialInstructions: "",
  });
  const [otDepartments, setOtDepartments] = useState([]);
  const [otSurgeons, setOtSurgeons] = useState([]);
  const [otSurgeryTypes, setOtSurgeryTypes] = useState([]);
  const [otSurgeriesList, setOtSurgeriesList] = useState([]);
  const [operationTheatres, setOperationTheatres] = useState([]);
  const [loadingOtRequestMasters, setLoadingOtRequestMasters] = useState(false);
  const [isSubmittingOtRequest, setIsSubmittingOtRequest] = useState(false);

  const inpatientId = selectedPatient?.inpatientId ?? selectedPatient?.ipdPatientId;

  const fetchOtRequestDepartments = useCallback(async () => {
    try {
      const res = await getRequest(
        `${GET_ALL_ACT_MAS_DEPT_FOR_DROPDOWN_END_URL}?${REQUEST_PARAM_DEPARTMENT_TYPE_CODE}=${FILTER_OPD_DEPT}`
      );
      if (res?.status === 200 && Array.isArray(res.response)) {
        setOtDepartments(res.response);
      }
    } catch (err) {
      console.error("Error fetching departments", err);
    }
  }, []);

  const fetchOtSurgeons = useCallback(async (departmentId) => {
    if (!departmentId) {
      setOtSurgeons([]);
      return;
    }
    try {
      const res = await getRequest(`${DOCTOR_BY_SPECIALITY}${departmentId}`);
      if (res?.status === 200 && Array.isArray(res.response)) {
        setOtSurgeons(res.response);
      }
    } catch (err) {
      console.error("Error fetching surgeons", err);
    }
  }, []);

  const fetchOtSurgeryTypes = useCallback(async () => {
    try {
      const res = await getRequest(MAS_SURGERY_TYPE_GET_ALL);
      if (res?.status === 200 && Array.isArray(res.response)) {
        setOtSurgeryTypes(res.response);
      }
    } catch (err) {
      console.error("Error fetching surgery types", err);
    }
  }, []);

  const fetchOtSurgeries = useCallback(async (surgeryTypeId) => {
    if (!surgeryTypeId) {
      setOtSurgeriesList([]);
      return;
    }
    try {
      const res = await getRequest(`${MAS_SURGERY_BY_SURGERY_TYPE}/${surgeryTypeId}`);
      if (res?.status === 200 && Array.isArray(res.response)) {
        setOtSurgeriesList(res.response);
      }
    } catch (err) {
      console.error("Error fetching surgeries", err);
    }
  }, []);

  const fetchOperationTheatres = useCallback(async () => {
    try {
      const res = await getRequest(`${MAS_OPERATION_THEATRE_GET_ALL}/1`);
      if (res?.status === 200 && Array.isArray(res.response)) {
        setOperationTheatres(res.response);
      }
    } catch (err) {
      console.error("Error fetching OTs", err);
    }
  }, []);

  useEffect(() => {
    fetchOtSurgeons(otRequestForm.departmentId);
  }, [otRequestForm.departmentId, fetchOtSurgeons]);

  const handleOpenRaiseOtRequest = async () => {
    setRaiseOtRequest(true);
    setLoadingOtRequestMasters(true);

    let finalDiagnosis = selectedPatient?.diagnosis || "";

    try {
      const requests = [
        otSurgeryTypes.length === 0 ? fetchOtSurgeryTypes() : Promise.resolve(),
        otDepartments.length === 0 ? fetchOtRequestDepartments() : Promise.resolve(),
        operationTheatres.length === 0 ? fetchOperationTheatres() : Promise.resolve(),
      ];

      if (inpatientId) {
        requests.push(
          getRequest(`${GET_IP_DIAGNOSIS_ENTRY}/${inpatientId}`)
            .then((res) => {
              if (res?.status === 200 && Array.isArray(res.response) && res.response.length > 0) {
                const diagnosesList = [];
                if (selectedPatient?.diagnosis) {
                  diagnosesList.push(selectedPatient.diagnosis);
                }
                res.response.forEach((item) => {
                  if (item.diagnosis && !diagnosesList.includes(item.diagnosis)) {
                    diagnosesList.push(item.diagnosis);
                  }
                });
                finalDiagnosis = diagnosesList.join(", ");
              }
            })
            .catch((err) => {
              console.error("Error fetching IP diagnosis entry", err);
            })
        );
      }

      await Promise.allSettled(requests);
    } finally {
      setOtSurgeriesList([]);
      setOtSurgeons([]);
      setOtRequestForm({
        departmentId: "",
        surgeryType: "",
        surgery: "",
        majorMinor: "",
        diagnosis: finalDiagnosis,
        primarySurgeon: "",
        priority: "Elective",
        preferredDate: "",
        preferredOT: "",
        preferredStartTime: "",
        preferredEndTime: "",
        expectedDuration: "",
        specialInstructions: "",
      });
      setLoadingOtRequestMasters(false);
    }
  };

  const handleCloseRaiseOtRequest = () => {
    if (isSubmittingOtRequest) return;
    setRaiseOtRequest(false);
  };

  const handleOtRequestChange = (field, value) => {
    setOtRequestForm((prev) => {
      const updated = { ...prev, [field]: value };
      if (field === "departmentId") {
        updated.primarySurgeon = "";
      }
      if (field === "surgeryType") {
        updated.surgery = "";
        updated.majorMinor = "";
        fetchOtSurgeries(value);
      }
      if (field === "surgery") {
        const selectedSurgery = otSurgeriesList.find(
          (s) => String(s.surgeryId) === String(value)
        );
        if (selectedSurgery) {
          updated.majorMinor = selectedSurgery.surgeryLevel
            ? selectedSurgery.surgeryLevel.charAt(0).toUpperCase() +
              selectedSurgery.surgeryLevel.slice(1).toLowerCase()
            : "";
        } else {
          updated.majorMinor = "";
        }
      }
      if (field === "preferredStartTime" || field === "preferredEndTime") {
        const startTime = field === "preferredStartTime" ? value : updated.preferredStartTime;
        const endTime = field === "preferredEndTime" ? value : updated.preferredEndTime;
        if (startTime && endTime) {
          const [sHour, sMinute] = startTime.split(":").map(Number);
          const [eHour, eMinute] = endTime.split(":").map(Number);
          const sTotal = sHour * 60 + sMinute;
          let eTotal = eHour * 60 + eMinute;
          if (eTotal < sTotal) eTotal += 24 * 60;
          updated.expectedDuration = String(eTotal - sTotal);
        } else {
          updated.expectedDuration = "";
        }
      }
      return updated;
    });
  };

  const handleSubmitOtRequest = async () => {
    if (
      !otRequestForm.departmentId ||
      !otRequestForm.surgeryType ||
      !otRequestForm.surgery ||
      !otRequestForm.diagnosis ||
      !otRequestForm.primarySurgeon ||
      !otRequestForm.preferredDate ||
      !otRequestForm.preferredOT ||
      !otRequestForm.preferredStartTime ||
      !otRequestForm.preferredEndTime
    ) {
      Swal.fire({
        title: "Warning",
        text: "Please fill all required fields.",
        icon: "warning",
      });
      return;
    }

    const parseTime = (timeString) => {
      if (!timeString) return null;
      if (timeString.split(":").length === 2) {
        return `${timeString}:00`;
      }
      return timeString;
    };

    const payload = {
      inpatientId: Number(inpatientId) || 0,
      patientId: Number(selectedPatient?.patientId || selectedPatient?.id) || 0,
      visitId: Number(selectedPatient?.visitId) || 0,
      hospitalId: parseInt(sessionStorage.getItem("hospitalId"), 10) || 12,
      surgeryTypeId: parseInt(otRequestForm.surgeryType, 10),
      surgeryId: parseInt(otRequestForm.surgery, 10),
      diagnosis: otRequestForm.diagnosis,
      departmentId: parseInt(otRequestForm.departmentId, 10),
      primarySurgeonId: parseInt(otRequestForm.primarySurgeon, 10),
      priority: otRequestForm.priority,
      preferredDate: otRequestForm.preferredDate,
      preferredOtId: parseInt(otRequestForm.preferredOT, 10) || 0,
      expectedDuration: parseInt(otRequestForm.expectedDuration, 10) || 0,
      specialInstructions: otRequestForm.specialInstructions,
      preferredStartTime: parseTime(otRequestForm.preferredStartTime),
      preferredEndTime: parseTime(otRequestForm.preferredEndTime),
    };

    setIsSubmittingOtRequest(true);
    try {
      const response = await postRequest(SAVE_OT_REQUEST, payload);
      if (response && response.status === 200) {
        setRaiseOtRequest(false);
        Swal.fire({
          title: "Success",
          text: "OT Request submitted successfully!",
          icon: "success",
        });
        fetchBookingHistory();
      } else {
        Swal.fire({
          title: "Error",
          text: response?.message || "Failed to submit OT Request.",
          icon: "error",
        });
      }
    } catch (err) {
      console.error("Error submitting OT Request:", err);
      Swal.fire({
        title: "Error",
        text: "An error occurred while submitting OT Request.",
        icon: "error",
      });
    } finally {
      setIsSubmittingOtRequest(false);
    }
  };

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
            <button type="button" className="btn btn-sm btn-primary" onClick={handleOpenRaiseOtRequest}>+ Raise OT Request</button>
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
                <h4 className="modal-title">OT Request - {selectedPatient?.patientName || ""}</h4>
                <button type="button" className="btn-close" onClick={handleCloseRaiseOtRequest} disabled={isSubmittingOtRequest}></button>
              </div>
              <div className="modal-body position-relative">
                {loadingOtRequestMasters && (
                  <div
                    className="position-absolute top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center"
                    style={{ backgroundColor: "rgba(255, 255, 255, 0.7)", zIndex: 10 }}
                  >
                    <div className="spinner-border text-primary" role="status">
                      <span className="visually-hidden">Loading...</span>
                    </div>
                  </div>
                )}

                <div className="card mb-4">
                  <div className="subTitle mb-0">
                    <h4>Patient Details</h4>
                  </div>
                  <div className="card-body">
                    <div className="row mb-2">
                      <div className="col-md-3 mb-3">
                        <label className="form-label fw-bold">UHID</label>
                        <input
                          type="text"
                          className="form-control"
                          readOnly
                          value={selectedPatient?.uhidNo || selectedPatient?.uhid || ""}
                        />
                      </div>
                      <div className="col-md-3 mb-3">
                        <label className="form-label fw-bold">Patient Name</label>
                        <input
                          type="text"
                          className="form-control"
                          readOnly
                          value={selectedPatient?.patientName || ""}
                        />
                      </div>
                      <div className="col-md-3 mb-3">
                        <label className="form-label fw-bold">Age / Gender</label>
                        <input
                          type="text"
                          className="form-control"
                          readOnly
                          value={
                            selectedPatient?.ageGender ||
                            [selectedPatient?.age, selectedPatient?.gender].filter(Boolean).join(" / ")
                          }
                        />
                      </div>
                      <div className="col-md-3 mb-3">
                        <label className="form-label fw-bold">Mobile No.</label>
                        <input
                          type="text"
                          className="form-control"
                          readOnly
                          value={selectedPatient?.mobileNo || selectedPatient?.phoneNumber || ""}
                        />
                      </div>
                      <div className="col-md-3 mb-3">
                        <label className="form-label fw-bold">Admission No.</label>
                        <input
                          type="text"
                          className="form-control"
                          readOnly
                          value={selectedPatient?.admissionNo || ""}
                        />
                      </div>
                      <div className="col-md-3 mb-3">
                        <label className="form-label fw-bold">Ward / Bed</label>
                        <input
                          type="text"
                          className="form-control"
                          readOnly
                          value={`${selectedWard?.wardName || selectedPatient?.ward || ""}${selectedPatient?.bedNo ? ` / ${selectedPatient.bedNo}` : ""}`}
                        />
                      </div>
                      <div className="col-md-3 mb-3">
                        <label className="form-label fw-bold">Consultant</label>
                        <input
                          type="text"
                          className="form-control"
                          readOnly
                          value={selectedPatient?.doctorName || ""}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="card mb-4">
                  <div className="subTitle mb-0">
                    <h4>Surgery Details</h4>
                  </div>
                  <div className="card-body">
                    <div className="row">
                      <div className="col-md-3 mb-3">
                        <label className="form-label fw-bold">Surgery Type <span className="text-danger">*</span></label>
                        <select
                          className="form-select"
                          value={otRequestForm.surgeryType}
                          onChange={(e) => handleOtRequestChange("surgeryType", e.target.value)}
                        >
                          <option value="">Select Surgery Type</option>
                          {otSurgeryTypes.map((st) => (
                            <option key={st.surgeryTypeId} value={st.surgeryTypeId}>
                              {st.surgeryTypeName}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="col-md-3 mb-3">
                        <label className="form-label fw-bold">Surgery <span className="text-danger">*</span></label>
                        <select
                          className="form-select"
                          value={otRequestForm.surgery}
                          onChange={(e) => handleOtRequestChange("surgery", e.target.value)}
                        >
                          <option value="">Select Surgery</option>
                          {otSurgeriesList.map((s) => (
                            <option key={s.surgeryId} value={s.surgeryId}>
                              {s.surgeryName}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="col-md-3 mb-3">
                        <label className="form-label fw-bold">Major / Minor</label>
                        <input
                          type="text"
                          className="form-control"
                          value={otRequestForm.majorMinor}
                          readOnly
                        />
                      </div>
                      <div className="col-md-3 mb-3">
                        <label className="form-label fw-bold">Diagnosis <span className="text-danger">*</span></label>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="Enter diagnosis"
                          value={otRequestForm.diagnosis}
                          onChange={(e) => handleOtRequestChange("diagnosis", e.target.value)}
                        />
                      </div>
                      <div className="col-md-3 mb-3">
                        <label className="form-label fw-bold">Department <span className="text-danger">*</span></label>
                        <select
                          className="form-select"
                          value={otRequestForm.departmentId}
                          onChange={(e) => handleOtRequestChange("departmentId", e.target.value)}
                        >
                          <option value="">Select Department</option>
                          {otDepartments.map((dept) => (
                            <option key={dept.id} value={dept.id}>
                              {dept.departmentName}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="col-md-3 mb-3">
                        <label className="form-label fw-bold">Primary Surgeon <span className="text-danger">*</span></label>
                        <select
                          className="form-select"
                          value={otRequestForm.primarySurgeon}
                          onChange={(e) => handleOtRequestChange("primarySurgeon", e.target.value)}
                          disabled={!otRequestForm.departmentId}
                        >
                          <option value="">Select Surgeon</option>
                          {otSurgeons.map((s) => (
                            <option key={s.userId} value={s.userId}>
                              {s.firstName} {s.middleName || ""} {s.lastName}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="col-md-3 mb-3">
                        <label className="form-label fw-bold">Priority <span className="text-danger">*</span></label>
                        <select
                          className="form-select"
                          value={otRequestForm.priority}
                          onChange={(e) => handleOtRequestChange("priority", e.target.value)}
                        >
                          <option value="Elective">Elective</option>
                          <option value="Urgent">Urgent</option>
                          <option value="Emergency">Emergency</option>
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
                    <div className="row">
                      <div className="col-md-3 mb-3">
                        <label className="form-label fw-bold">Preferred Date <span className="text-danger">*</span></label>
                        <input
                          type="date"
                          className="form-control"
                          value={otRequestForm.preferredDate}
                          onChange={(e) => handleOtRequestChange("preferredDate", e.target.value)}
                        />
                      </div>
                      <div className="col-md-3 mb-3">
                        <label className="form-label fw-bold">Preferred OT <span className="text-danger">*</span></label>
                        <select
                          className="form-select"
                          value={otRequestForm.preferredOT}
                          onChange={(e) => handleOtRequestChange("preferredOT", e.target.value)}
                        >
                          <option value="">Select OT</option>
                          {operationTheatres.map((ot) => (
                            <option key={ot.otId} value={ot.otId}>
                              {ot.otName}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="col-md-3 mb-3">
                        <label className="form-label fw-bold">Preferred Start <span className="text-danger">*</span></label>
                        <input
                          type="time"
                          className="form-control"
                          value={otRequestForm.preferredStartTime}
                          onChange={(e) => handleOtRequestChange("preferredStartTime", e.target.value)}
                        />
                      </div>
                      <div className="col-md-3 mb-3">
                        <label className="form-label fw-bold">Preferred End <span className="text-danger">*</span></label>
                        <input
                          type="time"
                          className="form-control"
                          value={otRequestForm.preferredEndTime}
                          onChange={(e) => handleOtRequestChange("preferredEndTime", e.target.value)}
                        />
                      </div>
                      <div className="col-md-3 mb-3">
                        <label className="form-label fw-bold">Duration (m)</label>
                        <input
                          type="number"
                          className="form-control"
                          value={otRequestForm.expectedDuration}
                          readOnly
                        />
                      </div>
                      <div className="col-md-9">
                        <label className="form-label fw-bold">Special Instructions / Remarks</label>
                        <textarea
                          className="form-control"
                          rows="3"
                          value={otRequestForm.specialInstructions}
                          onChange={(e) => handleOtRequestChange("specialInstructions", e.target.value)}
                          placeholder="Any special instructions for the OT team..."
                        />
                      </div>
                    </div>
                  </div>
                </div>

              </div>
              <div className="modal-footer justify-content-end gap-2">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleCloseRaiseOtRequest}
                  disabled={isSubmittingOtRequest}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleSubmitOtRequest}
                  disabled={isSubmittingOtRequest || loadingOtRequestMasters}
                >
                  {isSubmittingOtRequest ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" />
                      Submitting...
                    </>
                  ) : (
                    "Submit OT Request"
                  )}
                </button>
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