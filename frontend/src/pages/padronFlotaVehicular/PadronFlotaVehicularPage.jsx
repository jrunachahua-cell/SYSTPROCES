import PadronFlotaHeader
    from "../../components/padronFlotaVehicular/PadronFlotaHeader";

import PadronFlotaServicios
    from "../../components/padronFlotaVehicular/PadronFlotaServicios";

function PadronFlotaVehicularPage() {

    return (

        <>

            <div className="padron-flota-contenedor">

                <PadronFlotaHeader />

                <PadronFlotaServicios />

            </div>

        </>

    );

}


export default PadronFlotaVehicularPage;