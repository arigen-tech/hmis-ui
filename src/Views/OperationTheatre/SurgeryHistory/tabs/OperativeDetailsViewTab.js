const OperativeDetailsViewTab = () => {
  return (
    <>
      <div className='subTitle'>
        <h4>Operative Details</h4>
      </div>
      <section className="patient-card ">
        <div className="details-grid grid-col-4">
          <div className="detail-item">
            <span className="detail-label">Primary Surgeon</span>
            <span className="detail-value">Assigned Surgeon</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Assistant Surgeon</span>
            <span className="detail-value">Assigned Assistant</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Pre-Op Diagnosis</span>
            <span className="detail-value">Recorded diagnosis</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Post-Op Diagnosis</span>
            <span className="detail-value">Recorded diagnosis</span>
          </div>

          <div className="detail-item">
            <span className="detail-label">Procedure Performed</span>
            <span className="detail-value">Tympanoplasty</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Estimated Blood Loss</span>
            <span className="detail-value">20 ml</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Drain Placed</span>
            <span className="detail-value">No</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Complications</span>
            <span className="detail-value">No</span>
          </div>

          <div className="detail-item">
            <span className="detail-label">Specimen Collected</span>
            <span className="detail-value">No</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Surgery Outcome</span>
            <span className="detail-value">Completed</span>
          </div>
        </div>
      </section>

      <div className='row'>
        <div className="col-md-4 mb-3">
          <label className="form-label">Operative Notes</label>
          <textarea className="form-control" readOnly placeholder="Recorded clinical details from the operative record."></textarea>
        </div>
        <div className="col-md-4 mb-3">
          <label className="form-label">Surgical Findings</label>
          <textarea className="form-control" readOnly placeholder="Recorded clinical details from the operative record."></textarea>
        </div>
        <div className="col-md-4 mb-3">
          <label className="form-label">Post-Operative Notes</label>
          <textarea className="form-control" readOnly placeholder="Recorded clinical details from the operative record."></textarea>
        </div>

        <div className="col-md-6 mb-3">
          <label className="form-label">Post-Operative Instructions</label>
          <textarea className="form-control" readOnly placeholder="Recorded clinical details from the operative record."></textarea>
        </div>
        <div className="col-md-6 mb-3">
          <label className="form-label">Additional Notes</label>
          <textarea className="form-control" readOnly placeholder="Recorded clinical details from the operative record."></textarea>
        </div>
      </div>
    </>
  )
}

export default OperativeDetailsViewTab;