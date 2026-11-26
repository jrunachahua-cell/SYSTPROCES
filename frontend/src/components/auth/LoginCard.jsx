import { motion } from "framer-motion";

import Logo from "./Logo";
import LoginForm from "./LoginForm";

import "../../styles/loginCard.css";

function LoginCard() {

    return (

        <motion.div

            className="login-card"

            initial={{
                opacity: 0,
                x: -80
            }}

            animate={{
                opacity: 1,
                x: 0
            }}

            transition={{
                duration: .8,
                ease: "easeOut"
            }}

        >

            <motion.div

                initial={{
                    opacity: 0,
                    y: -40
                }}

                animate={{
                    opacity: 1,
                    y: 0
                }}

                transition={{
                    delay: .2
                }}

            >

                <Logo />

            </motion.div>

            <motion.div

                initial={{
                    opacity: 0,
                    y: 25
                }}

                animate={{
                    opacity: 1,
                    y: 0
                }}

                transition={{
                    delay: .45
                }}

            >

                <LoginForm />

            </motion.div>

        </motion.div>

    );

}

export default LoginCard;