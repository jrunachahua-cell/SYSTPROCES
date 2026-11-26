
import "../../styles/dashboard/dashboardCards.css";
import { motion } from "framer-motion";

function StatCard({
    title,
    value,
    icon,
    color,
    description,
    loading = false
}) {

    return (

        <motion.div
            className="stat-card"

            style={{
                "--card-color": color
            }}

            initial={{
                opacity: 0,
                y: 30
            }}

            animate={{
                opacity: 1,
                y: 0
            }}

            transition={{
                duration: 0.4
            }}

            whileHover={{
                y: -5,
                scale: 1.02
            }}
        >

            <div className="stat-header">

                <div>

                    <span className="stat-title">
                        {title}
                    </span>

                    <motion.h2
                        className="stat-value"
                        key={value}
                        initial={{
                            opacity: 0,
                            scale: 0.85
                        }}
                        animate={{
                            opacity: 1,
                            scale: 1
                        }}
                        transition={{
                            duration: 0.3
                        }}
                    >
                        {loading
                            ? "..."
                            : Number(value ?? 0).toLocaleString("es-PE")
                        }
                    </motion.h2>

                </div>

                <div className="stat-icon">
                    {icon}
                </div>

            </div>

            <div className="stat-footer">

                <span>
                    {description}
                </span>

            </div>

        </motion.div>

    );

}

export default StatCard;
