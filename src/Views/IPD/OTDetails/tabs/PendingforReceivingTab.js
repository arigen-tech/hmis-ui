import { useEffect, useState } from "react";
import Pagination, { DEFAULT_ITEMS_PER_PAGE } from "../../../../Components/Pagination";
import { getRequest } from "../../../../service/apiService";
import { OT_PATIENT_RECEIPT_LIST } from "../../../../config/apiConfig";
import { formatDateForDisplay, formatDateTimeForDisplay } from "../../../../utils/dateUtils";

const formatTitleCase = (value) => {
  if (!value) return "-";
  const str = String(value).trim();
  if (!str) return "-";
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

const formatScheduledDateTime = (item) => {
  const date = item.scheduledDate || item.preferredDate || "";
  const start = item.scheduledStartTime || item.preferredStartTime || "";
  const end = item.preferredEndTime || "";

  if (!date && !start) return "-";

  const datePart = date ? String(date).split("T")[0] : "";
  if (datePart && start) {
    const startFormatted = formatDateTimeForDisplay(`${datePart}T${start}`, "-");
    if (end) {
      const endFormatted = formatDateTimeForDisplay(`${datePart}T${end}`, "");
      const endTimePart = endFormatted ? endFormatted.split(" ")[1] : end;
      return endTimePart ? `${startFormatted} - ${endTimePart}` : startFormatted;
    }
    return startFormatted;
  }

  return date ? formatDateForDisplay(date, "-") : start;
};

const getPacStatusLabel = (item) => {
  const pacReq = String(item.pacRequired || "").trim().toUpperCase();
  const pacDone = String(item.pacDone || "").trim().toUpperCase();
  if (pacReq === "N") return "Not Required";
  if (pacDone === "Y") return "Cleared";
  if (pacReq === "Y") return "Pending";
  return "-";
};

const PendingforReceivingTab = ({ inpatientId = null, selectedPatient = null } = {}) => {
  const resolvedInpatientId =
    inpatientId ?? selectedPatient?.inpatientId ?? selectedPatient?.ipdPatientId ?? null;

  const [pendingList, setPendingList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  const fetchPendingReceiptList = async (page = 0, targetInpatientId = resolvedInpatientId) => {
    if (!targetInpatientId) {
      setPendingList([]);
      setTotalItems(0);
      setErrorMessage("");
      return;
    }

    setLoading(true);
    setErrorMessage("");
    try {
      const params = new URLSearchParams({
        inpatientId: targetInpatientId,
        page: page,
        size: DEFAULT_ITEMS_PER_PAGE,
      });
      const res = await getRequest(`${OT_PATIENT_RECEIPT_LIST}?${params.toString()}`);
      if (res?.response) {
        const content = Array.isArray(res.response.content)
          ? res.response.content
          : Array.isArray(res.response)
            ? res.response
            : [];
        setPendingList(content);
        setTotalItems(
          res.response.totalElements !== undefined
            ? res.response.totalElements
            : content.length
        );
      } else {
        setPendingList([]);
        setTotalItems(0);
      }
    } catch (error) {
      console.error("Error fetching pending for receiving list:", error);
      setPendingList([]);
      setTotalItems(0);
      setErrorMessage(error?.message || "Failed to fetch pending for receiving list.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setCurrentPage(1);
    fetchPendingReceiptList(0, resolvedInpatientId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resolvedInpatientId]);

  const handlePageChange = (page) => {
    setCurrentPage(page);
    fetchPendingReceiptList(page - 1, resolvedInpatientId);
  };

  return (
    <div className="card">
      <div className="subTitle mb-0">
        <h4>Pending for Receiving</h4>
      </div>
      <div className="card-body">
        {errorMessage && (
          <div className="alert alert-danger py-2 mb-3">{errorMessage}</div>
        )}
        <div className="table-responsive">
          <table className="table table-bordered table-hover table-sm align-middle mb-2">
            <thead className="table-light">
              <tr>
                <th>Booking No.</th>
                <th>Surgery</th>
                <th>Surgeon</th>
                <th>Operation Theatre</th>
                <th>Scheduled Date & Time</th>
                <th>Ward / Bed</th>
                <th>Priority</th>
                <th>PAC Status</th>
                <th className="text-center">Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="9" className="text-center py-3 text-muted">
                    <span
                      className="spinner-border spinner-border-sm me-2"
                      role="status"
                      aria-hidden="true"
                    ></span>
                    Loading pending for receiving details...
                  </td>
                </tr>
              ) : pendingList.length > 0 ? (
                pendingList.map((item, idx) => {
                  const surgeryNames =
                    Array.isArray(item.surgeries) && item.surgeries.length > 0
                      ? item.surgeries.map((s) => s.surgeryName).filter(Boolean).join(", ")
                      : item.surgeryName || "-";
                  const wardBed =
                    [item.wardName, item.bedName || item.bedNumber].filter(Boolean).join(" / ") ||
                    "-";
                  const pacLabel = getPacStatusLabel(item);

                  return (
                    <tr key={item.otBookingId ?? idx}>
                      <td>{item.bookingNo || item.otBookingId || "-"}</td>
                      <td>{surgeryNames || "-"}</td>
                      <td>{item.surgeonName || "-"}</td>
                      <td>{item.otName || "-"}</td>
                      <td>{formatScheduledDateTime(item)}</td>
                      <td>{wardBed}</td>
                      <td>{formatTitleCase(item.priority)}</td>
                      <td>{pacLabel}</td>
                      <td className="text-center">
                        <span className="badge bg-info text-dark">
                          {item.statusName || "Sent to OT"}
                        </span>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="9" className="text-center py-3 text-muted">
                    No surgeries pending for receiving.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          totalItems={totalItems}
          itemsPerPage={DEFAULT_ITEMS_PER_PAGE}
          currentPage={currentPage}
          onPageChange={handlePageChange}
        />
      </div>
    </div>
  );
};

export default PendingforReceivingTab;