
const SummaryViewTab = () => {
  return (
    <>

      <div className="subTitle">
        <h4>Surgery Summary</h4>
      </div>
      <section className="patient-card ">
        <div className="details-grid grid-col-4">
          <div className="detail-item">
            <span className="detail-label">Surgery Type</span>
            <span className="detail-value">ENT Surgery</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Major / Minor</span>
            <span className="detail-value">Major</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Priority</span>
            <span className="detail-value">Elective</span>
          </div>

          <div className="detail-item">
            <span className="detail-label">Surgery Start Time</span>
            <span className="detail-value">04:00 PM</span>
          </div>

          <div className="detail-item">
            <span className="detail-label">Surgery End Time</span>
            <span className="detail-value">05:00 PM</span>
          </div>

          <div className="detail-item">
            <span className="detail-label">Duration</span>
            <span className="detail-value">60 Minutes</span>
          </div>

          <div className="detail-item">
            <span className="detail-label">Anaesthesia Type</span>
            <span className="detail-value">General</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Surgery Outcome</span>
            <span className="detail-value">Completed</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Complications</span>
            <span className="detail-value">None Recorded</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Estimated Blood Loss</span>
            <span className="detail-value">20 ml</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Recovery Status</span>
            <span className="detail-value">Completed</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Transferred To</span>
            <span className="detail-value">Surgical ICU</span>
          </div>
        </div>
      </section>

      <div className="subTitle">
        <h4>Pre-Operative Details</h4>
      </div>
      <div className="checklist mb-4">
        <div className="checklistItem">
          <span className="checkIcon">✓</span>
          <span>PAC Assessment</span>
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
      <div className='row'>
        <div className="col-md-6">
          <textarea className="form-control" readOnly placeholder="Continue monitoring as per the treating surgeon's documented instructions."></textarea>
        </div>
      </div>


    </>
  )
}

export default SummaryViewTab;