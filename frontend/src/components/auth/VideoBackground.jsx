import { useEffect, useState } from "react";

import "../../styles/video.css";
import { motion } from "framer-motion";
import video1 from "../../assets/videos/video1.mp4";
import video2 from "../../assets/videos/video2.mp4";
import video3 from "../../assets/videos/video3.mp4";

const videos = [
    video1,
    video2,
    video3
];

function VideoBackground() {

    const [current, setCurrent] = useState(0);

    useEffect(() => {

        const intervalo = setInterval(() => {

            setCurrent((prev) =>

                (prev + 1) % videos.length

            );

        }, 12000);

        return () => clearInterval(intervalo);

    }, []);

    return (

        <section className="video-background">

            {
                videos.map((video, index) => (

                    <video

                        key={index}

                        autoPlay

                        muted

                        loop

                        playsInline

                        className={

                            index === current

                                ? "background-video active"

                                : "background-video"

                        }

                    >

                        <source
                            src={video}
                            type="video/mp4"
                        />

                    </video>

                ))
            }

            <div className="video-overlay"></div>

            <div className="glow glow1"></div>

            <div className="glow glow2"></div>

            <div className="particles">

                {
                    Array.from({ length: 18 }).map((_, i) => (

                        <span key={i}></span>

                    ))
                }

            </div>

            <motion.div

                className="video-text"

                initial={{
                    opacity: 0,
                    x: 80
                }}

                animate={{
                    opacity: 1,
                    x: 0
                }}

                transition={{
                    duration: 1,
                    delay: .4
                }}

            >

                <small>

                    Bienvenido a

                </small>

                <h1>

                    SystProces

                </h1>

                <h2>

                    Sistema Documental Web

                </h2>

                <p>

                    Plataforma moderna para la gestión,
                    seguimiento y control documental del
                    Área Técnica Funcional del Servicio
                    de Transporte Terrestre.

                </p>

            </motion.div>

        </section>

    );

}

export default VideoBackground;