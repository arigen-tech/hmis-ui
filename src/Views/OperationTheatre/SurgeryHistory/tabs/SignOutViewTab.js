const SignOutViewTab = () => {
    return (
        <>
            <div className='subTitle'>
                <h4>Surgery Finalization & Sign Out</h4>
            </div>
            <div className="checklist mb-4" style={{gridTemplateColumns:"1fr"}}>
                <div className="checklistItem">
                    <span className="checkIcon">✓</span>
                    <span>Procedure performed confirmed</span>
                </div>
                <div className="checklistItem">
                    <span className="checkIcon">✓</span>
                    <span>Instrument, sponge and needle counts verified</span>
                </div>
                <div className="checklistItem">
                    <span className="checkIcon">✓</span>
                    <span>Specimen labelling verified - Not Applicable</span>
                </div>
                <div className="checklistItem">
                    <span className="checkIcon">✓</span>
                    <span>Equipment issues reviewed</span>
                </div>
                <div className="checklistItem">
                    <span className="checkIcon">✓</span>
                    <span>Post-operative concerns discussed</span>
                </div>
            </div>

            <section className="patient-card mb-0">
                  <div className="details-grid grid-col-4">                  

                    <div className="detail-item">
                      <span className="detail-label">Verified By</span>
                      <span className="detail-value">Assigned OT Staff</span>
                    </div>

                    <div className="detail-item">
                      <span className="detail-label">Finalized Date & Time</span>
                      <span className="detail-value">05/11/2026 05:10 PM</span>
                    </div>

                    <div className="detail-item">
                      <span className="detail-label">Surgery Status</span>
                      <span className="detail-value">
                        <span className="badgeCustom badge bg-success" style={{fontSize:"12px"}}>Completed</span>
                      </span>
                    </div>

                    <div className="detail-item">
                      <span className="detail-label">Billing Status</span>
                      <span className="detail-value">Charges Posted</span>
                    </div>
                  </div>
                </section>

        </>
    )
}

export default SignOutViewTab;