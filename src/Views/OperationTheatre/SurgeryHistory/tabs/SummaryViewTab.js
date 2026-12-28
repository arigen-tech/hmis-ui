
import { formatDateTimeForDisplay } from "../../../../utils/dateUtils";

const formatTitleCase = (value) => {
  if (!value) return "-";
  const str = String(value).trim();
  if (!str) return "-";
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

const calculateDurationDisplay = (startDt, endDt) => {
  if (!startDt || !endDt) return "-";
  const start = new Date(startDt);
  const end = new Date(endDt);
  if (isNaN(start.getTime()) || isNaN(end.getTime())) return "-";
  const diffMins = Math.round((end.getTime() - start.getTime()) / 60000);
  if (diffMins < 0) return "-";
  return `${diffMins} Minutes`;
};

const SummaryViewTab = ({
  selectedSurgery = null,
  operativeData = null,
  loadingOperative = false,
}) => {
  const startDatetime =
    selectedSurgery?.surgeryStartDatetime || operativeData?.surgeryStartDatetime;
  const endDatetime =
    selectedSurgery?.surgeryEndDatetime || operativeData?.surgeryEndDatetime;

  const isAnesthesiaNotRequired =
    String(selectedSurgery?.isAnesthesiaRequired || "").trim().toUpperCase() === "N";
  const anaesthesiaDisplay = isAnesthesiaNotRequired
    ? "Not Required"
    : selectedSurgery?.anaesthesiaTypeName || "-";

  const rawComplication =
    operativeData?.complication ?? selectedSurgery?.complication;
  const complicationCode = String(rawComplication || "").trim().toUpperCase();
  const complicationRemarks =
    operativeData?.complicationRemarks || selectedSurgery?.complicationRemarks;
  const complicationsDisplay =
    complicationCode === "Y"
      ? complicationRemarks || "Yes"
      : complicationRemarks || "None Recorded";

  const statusCode = String(selectedSurgery?.statusCode || "").trim().toUpperCase();
  const statusDisplay =
    statusCode === "PATIENT_TRANSFERRED"
      ? "Completed"
      : selectedSurgery?.statusName || "-";

  const surgeryOutcomeDisplay =
    operativeData?.executionStatus
      ? formatTitleCase(operativeData.executionStatus)
      : statusDisplay;

  const transferredToDisplay =
    [selectedSurgery?.wardName, selectedSurgery?.bedNumber]
      .filter(Boolean)
      .join(" / ") || "-";

  const isPacRequired =
    String(selectedSurgery?.isPacRequired ?? selectedSurgery?.pacRequired ?? "")
      .trim()
      .toUpperCase() === "Y";
  const isPacDone =
    String(selectedSurgery?.isPacDone ?? selectedSurgery?.pacDone ?? "")
      .trim()
      .toUpperCase() === "Y";

  return (
    <>
      <div className="subTitle">
        <h4>Surgery Summary</h4>
      </div>
      <section className="patient-card ">
        <div className="details-grid grid-col-4">
          <div className="detail-item">
            <span className="detail-label">Surgery</span>
            <span className="detail-value">
              {selectedSurgery?.surgeryName || "-"}
            </span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Major / Minor</span>
            <span className="detail-value">
              {formatTitleCase(selectedSurgery?.surgeryLevel)}
            </span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Priority</span>
            <span className="detail-value">
              {formatTitleCase(selectedSurgery?.priority)}
            </span>
          </div>

          <div className="detail-item">
            <span className="detail-label">Surgery Start Time</span>
            <span className="detail-value">
              {formatDateTimeForDisplay(startDatetime, "-")}
            </span>
          </div>

          <div className="detail-item">
            <span className="detail-label">Surgery End Time</span>
            <span className="detail-value">
              {formatDateTimeForDisplay(endDatetime, "-")}
            </span>
          </div>

          <div className="detail-item">
            <span className="detail-label">Duration</span>
            <span className="detail-value">
              {calculateDurationDisplay(startDatetime, endDatetime)}
            </span>
          </div>

          <div className="detail-item">
            <span className="detail-label">Anaesthesia Type</span>
            <span className="detail-value">{anaesthesiaDisplay}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Surgery Outcome</span>
            <span className="detail-value">{surgeryOutcomeDisplay}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Complications</span>
            <span className="detail-value">{complicationsDisplay}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Estimated Blood Loss</span>
            <span className="detail-value">
              {loadingOperative && !operativeData
                ? "Loading..."
                : operativeData?.estimatedBloodLossMl !== null &&
                    operativeData?.estimatedBloodLossMl !== undefined
                  ? `${operativeData.estimatedBloodLossMl} ml`
                  : "-"}
            </span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Recovery Status</span>
            <span className="detail-value">{statusDisplay}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Transferred To</span>
            <span className="detail-value">{transferredToDisplay}</span>
          </div>
        </div>
      </section>

      <div className="subTitle">
        <h4>Pre-Operative Details</h4>
      </div>
      <div className="checklist mb-4">
        <div className="checklistItem">
          <span className="checkIcon">{!isPacRequired || isPacDone ? "✓" : "!"}</span>
          <span>
            PAC Assessment
            {!isPacRequired ? " (Not Required)" : isPacDone ? "" : " (Pending)"}
          </span>
        </div>
        <div className="checklistItem">
          <span className="checkIcon">✓</span>
          <span>Patient Consent</span>
        </div>
        <div className="checklistItem">
          <span className="checkIcon">✓</span>
          <span>Ward Preparation</span>
        </div>
        <div className="checklistItem">
          <span className="checkIcon">✓</span>
          <span>Pre-Operative Checklist</span>
        </div>
      </div>

      <div className="subTitle">
        <h4>Post-Operative Instructions</h4>
      </div>
      <div className="row">
        <div className="col-md-6">
          <textarea
            className="form-control"
            rows="3"
            readOnly
            value={operativeData?.postOperativeInstructions || ""}
            placeholder={
              loadingOperative
                ? "Loading post-operative instructions..."
                : "No post-operative instructions recorded."
            }
          ></textarea>
        </div>
      </div>
    </>
  );
};

export default SummaryViewTab;