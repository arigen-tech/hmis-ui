import React from 'react'

const DrugsViewTab = () => {
    return (
        <>
            <div className="">
                <div className="subTitle">
                    <h4>Drugs Used During Surgery</h4>
                </div>
                <div className="table-responsive">
                    <table className="table table-bordered table-sm align-middle">
                        <thead className="table-light">
                            <tr>
                                <th>Drug</th>
                                <th>Administered Dose</th>
                                <th>Route</th>
                                <th>Time</th>
                                <th>Administered By</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>Recorded Drug A</td>
                                <td>Recorded dose</td>
                                <td>IV</td>
                                <td>03:50 PM</td>
                                <td>Anaesthetist</td>
                            </tr>
                            <tr>
                                <td>Recorded Drug B</td>
                                <td>Recorded dose</td>
                                <td>IV</td>
                                <td>04:00 PM</td>
                                <td>Anaesthetist</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </>
    )
}

export default DrugsViewTab;