
const TransferDetailsViewTab = () => {
    return (
        <>
            <div className="subTitle">
                <h4>Patient Transfer & Receiving Details</h4>
            </div>

            <section className="patient-card ">
                <div className="details-grid grid-col-4">
                    <div className="detail-item">
                        <span className="detail-label">Previous Ward</span>
                        <span className="detail-value">Gastroenterology</span>
                    </div>
                    <div className="detail-item">
                        <span className="detail-label">Previous Bed</span>
                        <span className="detail-value">GT01-06</span>
                    </div>
                    <div className="detail-item">
                        <span className="detail-label">Transferred From</span>
                        <span className="detail-value">Recovery Room</span>
                    </div>
                    <div className="detail-item">
                        <span className="detail-label">Destination</span>
                        <span className="detail-value">Surgical ICU</span>
                    </div>

                    <div className="detail-item">
                        <span className="detail-label">Destination Bed</span>
                        <span className="detail-value">ICU-05</span>
                    </div>
                    <div className="detail-item">
                        <span className="detail-label">Transfer Date & Time</span>
                        <span className="detail-value">05/11/2026 06:10 PM</span>
                    </div>
                    <div className="detail-item">
                        <span className="detail-label">Transferred By</span>
                        <span className="detail-value">OT Nurse</span>
                    </div>
                    <div className="detail-item">
                        <span className="detail-label">Transfer Mode</span>
                        <span className="detail-value">Hospital Bed</span>
                    </div>

                    <div className="detail-item">
                        <span className="detail-label">Received By</span>
                        <span className="detail-value">ICU Nurse</span>
                    </div>
                    <div className="detail-item">
                        <span className="detail-label">Received Date & Time</span>
                        <span className="detail-value">05/11/2026 06:20 PM</span>
                    </div>
                </div>
            </section>

            <div className='row'>
                <div className="col-md-6 mb-2">
                    <label className="form-label">Transfer Reason</label>
                    <textarea className="form-control" readOnly placeholder="Post-operative monitoring as advised by the treating clinician."></textarea>
                </div>
                <div className="col-md-6 mb-2">
                    <label className="form-label">Receiving Remarks</label>
                    <textarea className="form-control" readOnly placeholder="Patient received and clinical handover acknowledged."></textarea>
                </div>                
            </div>
        </>
    )
}

export default TransferDetailsViewTab;