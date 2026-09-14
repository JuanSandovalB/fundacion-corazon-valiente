import Navbar from "../components/Navbar";
import Link from "next/link";
import type { Metadata } from "next";


export const metadata: Metadata = {
  title:
    "Curso de Prevención de la Conducta Suicida | Fundación Corazón Valiente",

  description:
    "Curso virtual certificable de 20 horas de la Fundación Corazón Valiente Colombia. Herramientas para reconocer, escuchar, acompañar y buscar ayuda.",
};



const modulos = [

  {
    numero: "01",
    horas: "6 horas",
    titulo: "Comprender para prevenir",
    descripcion:
      "Comprende conceptos fundamentales, factores de riesgo, factores protectores, señales de alerta y mitos relacionados con la conducta suicida.",

    temas: [
      "Conceptos fundamentales",
      "Mitos y realidades",
      "Factores de riesgo",
      "Factores protectores",
      "Señales de alerta",
      "Análisis de situaciones cotidianas",
    ],
  },

  {
    numero: "02",
    horas: "7 horas",
    titulo: "Reconocer, escuchar y acompañar",
    descripcion:
      "Desarrolla herramientas para iniciar conversaciones difíciles, escuchar sin juzgar, reconocer señales que requieren atención y acompañar de manera responsable.",

    temas: [
      "Escucha activa",
      "Comunicación empática",
      "Cómo inicHiar una conversación",
      "Preguntas directas y responsables",
      "Qué decir y qué evitar",
      "Acompañamiento inicial",
    ],
  },

  {
    numero: "03",
    horas: "7 horas",
    titulo: "Rutas de ayuda y derivación",
    descripcion:
      "Aprende a identificar cuándo una situación requiere apoyo especializado, cómo activar rutas de atención y cómo orientar hacia redes y servicios de ayuda.",

    temas: [
      "Identificación del nivel de alerta",
      "Activación de redes de apoyo",
      "Rutas de atención",
      "Derivación responsable",
      "Acompañamiento comunitario",
      "Autocuidado de quien acompaña",
    ],
  },

];



const whatsappUrl = `https://wa.me/573118449229?text=${encodeURIComponent(
  `Hola Fundación Corazón Valiente. Estoy interesado(a) en inscribirme al Curso de Prevención de la Conducta Suicida: Herramientas para reconocer, escuchar, acompañar y buscar ayuda. Quisiera recibir información sobre fechas, inscripción y certificación.`
)}`;

const formularioInscripcion =
  "https://forms.gle/kKRL2sEfo6UTJUos9";



export default function CursosPage() {

  return (

    <>

      <Navbar />



      <main className="cursos-page">



        {/* =====================================================
            HERO DEL CURSO
        ===================================================== */}


        <section className="curso-hero">
          <div className="container curso-back-wrapper">

  <Link
    href="/"
    className="curso-back-link"
  >
    <span className="curso-back-arrow">
      ←
    </span>

    Volver al inicio
  </Link>

</div>

          <div className="container curso-hero-grid">


            <div className="curso-hero-content">


              <div className="curso-badges">

                <span className="curso-badge curso-badge-primary">
                  Inscripciones abiertas
                </span>

                <span className="curso-badge">
                  100 % virtual
                </span>

              </div>



              <span className="cursos-kicker">
                FORMACIÓN PARA EL CUIDADO Y LA PREVENCIÓN
              </span>



              <h1>
                Curso de Prevención de la Conducta Suicida
              </h1>



              <p className="curso-hero-subtitle">
                Herramientas para reconocer, escuchar, acompañar y buscar ayuda.
              </p>



              <p className="curso-hero-description">
                Una experiencia de formación orientada a fortalecer conocimientos
                y capacidades prácticas para reconocer señales de alerta,
                escuchar de manera adecuada, acompañar responsablemente y
                comprender cuándo y cómo buscar ayuda.
              </p>



              <div className="curso-hero-actions">


                <a
                  href={formularioInscripcion}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="curso-button curso-button-primary"
                >
                  Inscribirme por WhatsApp
                </a>


                <a
                  href="#contenido"
                  className="curso-button curso-button-secondary"
                >
                  Conocer el contenido
                </a>


              </div>


            </div>




            {/* RESUMEN DEL CURSO */}

            <aside className="curso-summary-card">


              <span className="curso-summary-label">
                INFORMACIÓN DEL CURSO
              </span>


              <h2>
                Formación virtual certificable
              </h2>



              <div className="curso-summary-items">


                <div className="curso-summary-item">

                  <span className="curso-summary-icon">
                    ◷
                  </span>

                  <div>
                    <small>Duración</small>
                    <strong>20 horas</strong>
                  </div>

                </div>



                <div className="curso-summary-item">

                  <span className="curso-summary-icon">
                    ▣
                  </span>

                  <div>
                    <small>Modalidad</small>
                    <strong>Virtual</strong>
                  </div>

                </div>



                <div className="curso-summary-item">

                  <span className="curso-summary-icon">
                    ✓
                  </span>

                  <div>
                    <small>Certificación</small>
                    <strong>Certificable</strong>
                  </div>

                </div>



                <div className="curso-summary-item">

                  <span className="curso-summary-icon">
                    ◉
                  </span>

                  <div>
                    <small>Enfoque</small>
                    <strong>Teórico-práctico</strong>
                  </div>

                </div>


              </div>



              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="curso-summary-button"
              >
                Solicitar información
              </a>


            </aside>


          </div>

        </section>



        {/* =====================================================
            PRESENTACIÓN
        ===================================================== */}


        <section className="section curso-intro">

          <div className="container curso-intro-grid">


            <div>

              <span className="section-kicker">
                SOBRE EL CURSO
              </span>

              <h2>
                Aprender a reconocer también es una forma de cuidar
              </h2>

            </div>


            <div className="curso-intro-text">

              <p>
                En diferentes espacios de la vida cotidiana pueden aparecer
                señales que indican que una persona atraviesa una situación
                emocional difícil. Saber reconocerlas y responder de manera
                adecuada puede contribuir a facilitar la búsqueda de ayuda.
              </p>

              <p>
                Este curso busca ofrecer herramientas comprensibles y aplicables
                en contextos familiares, educativos, sociales, laborales y
                comunitarios.
              </p>

            </div>


          </div>

        </section>



        {/* =====================================================
            QUÉ APRENDERÁS
        ===================================================== */}


        <section className="section curso-learning-section">

          <div className="container">


            <div className="section-heading">

              <span className="section-kicker">
                APRENDIZAJE APLICADO
              </span>

              <h2>
                ¿Qué aprenderás?
              </h2>

              <p>
                Herramientas que podrás reconocer y aplicar en situaciones
                de la vida cotidiana.
              </p>

            </div>



            <div className="curso-learning-grid">


              <article className="curso-learning-card">

                <span className="curso-learning-number">
                  01
                </span>

                <h3>
                  Reconocer
                </h3>

                <p>
                  Identificar señales de alerta, factores de riesgo y cambios
                  que pueden requerir atención.
                </p>

              </article>



              <article className="curso-learning-card">

                <span className="curso-learning-number">
                  02
                </span>

                <h3>
                  Escuchar
                </h3>

                <p>
                  Desarrollar una escucha respetuosa, empática y libre de
                  juicios.
                </p>

              </article>



              <article className="curso-learning-card">

                <span className="curso-learning-number">
                  03
                </span>

                <h3>
                  Acompañar
                </h3>

                <p>
                  Conocer formas responsables de brindar apoyo inicial sin
                  asumir funciones profesionales que no correspondan.
                </p>

              </article>



              <article className="curso-learning-card">

                <span className="curso-learning-number">
                  04
                </span>

                <h3>
                  Buscar ayuda
                </h3>

                <p>
                  Reconocer cuándo es necesario activar redes de apoyo,
                  rutas de atención o acompañamiento profesional.
                </p>

              </article>


            </div>

          </div>

        </section>



        {/* =====================================================
            MÓDULOS
        ===================================================== */}


        <section
          id="contenido"
          className="section curso-modulos-section"
        >


          <div className="container">


            <div className="section-heading">

              <span className="section-kicker">
                PLAN DE FORMACIÓN
              </span>

              <h2>
                20 horas de formación
              </h2>

              <p>
                El curso está organizado en tres módulos que avanzan desde
                la comprensión hasta la aplicación práctica.
              </p>

            </div>



            <div className="curso-modulos-list">


              {modulos.map((modulo) => (

                <article
                  className="curso-modulo-card"
                  key={modulo.numero}
                >


                  <div className="curso-modulo-number">
                    {modulo.numero}
                  </div>



                  <div className="curso-modulo-content">


                    <div className="curso-modulo-header">


                      <div>

                        <span className="curso-modulo-hours">
                          {modulo.horas}
                        </span>

                        <h3>
                          {modulo.titulo}
                        </h3>

                      </div>


                    </div>



                    <p>
                      {modulo.descripcion}
                    </p>



                    <div className="curso-modulo-topics">


                      {modulo.temas.map((tema) => (

                        <span key={tema}>
                          {tema}
                        </span>

                      ))}


                    </div>


                  </div>


                </article>

              ))}


            </div>


          </div>

        </section>



        {/* =====================================================
            METODOLOGÍA
        ===================================================== */}


        <section className="section curso-methodology-section">

          <div className="container curso-methodology-grid">


            <div className="curso-methodology-content">

              <span className="section-kicker">
                METODOLOGÍA
              </span>

              <h2>
                Aprender comprendiendo y practicando
              </h2>

              <p>
                La formación combina contenidos conceptuales con situaciones
                prácticas, ejercicios de reflexión y escenarios cotidianos.
              </p>


              <div className="curso-methodology-percentages">


                <div>

                  <strong>
                    40 %
                  </strong>

                  <span>
                    Conceptos y fundamentos
                  </span>

                </div>


                <div>

                  <strong>
                    60 %
                  </strong>

                  <span>
                    Aplicación y práctica
                  </span>

                </div>


              </div>


            </div>



            <div className="curso-methodology-examples">


              <span className="curso-example-label">
                ALGUNAS SITUACIONES DE APRENDIZAJE
              </span>


              <div className="curso-example">

                <strong>
                  Situación familiar
                </strong>

                <p>
                  ¿Cómo actuar cuando un familiar presenta cambios importantes
                  en su comportamiento?
                </p>

              </div>



              <div className="curso-example">

                <strong>
                  Situación social
                </strong>

                <p>
                  ¿Cómo iniciar una conversación cuando una persona expresa
                  desesperanza o aislamiento?
                </p>

              </div>



              <div className="curso-example">

                <strong>
                  Entorno comunitario
                </strong>

                <p>
                  ¿Cuándo una señal requiere acompañamiento y cuándo es
                  necesario buscar ayuda especializada?
                </p>

              </div>


            </div>


          </div>

        </section>



        {/* =====================================================
            PÚBLICO
        ===================================================== */}


        <section className="section curso-public-section">

          <div className="container curso-public-grid">


            <div>

              <span className="section-kicker">
                ¿A QUIÉN ESTÁ DIRIGIDO?
              </span>

              <h2>
                Una formación pensada para diferentes contextos
              </h2>

            </div>



            <div className="curso-public-items">


              <span>
                Familias y cuidadores
              </span>

              <span>
                Docentes y comunidad educativa
              </span>

              <span>
                Líderes sociales y comunitarios
              </span>

              <span>
                Organizaciones sociales
              </span>

              <span>
                Equipos de trabajo
              </span>

              <span>
                Personas interesadas en prevención y bienestar
              </span>


            </div>


          </div>

        </section>



        {/* =====================================================
            CERTIFICACIÓN
        ===================================================== */}


        <section className="section curso-certificate-section">


          <div className="container curso-certificate-card">


            <div className="curso-certificate-icon">
              ✓
            </div>


            <div>

              <span className="section-kicker">
                FORMACIÓN CERTIFICABLE
              </span>

              <h2>
                Curso virtual de 20 horas
              </h2>

              <p>
                Los participantes que cumplan con los requisitos establecidos
                para el proceso formativo podrán acceder a la certificación
                correspondiente.
              </p>

            </div>


          </div>


        </section>



        {/* =====================================================
            AVISO RESPONSABLE
        ===================================================== */}


        <section className="curso-responsible-note">

          <div className="container">

            <strong>
              Formación para la prevención
            </strong>

            <p>
              Este curso tiene fines educativos y preventivos. No reemplaza
              la valoración, diagnóstico, tratamiento o intervención de
              profesionales o servicios especializados en salud mental.
            </p>

          </div>

        </section>



        {/* =====================================================
            CTA FINAL
        ===================================================== */}


        <section className="curso-final-cta">


          <div className="container curso-final-cta-content">


            <span>
              FUNDACIÓN CORAZÓN VALIENTE COLOMBIA
            </span>


            <h2>
              ¿Quieres hacer parte de esta formación?
            </h2>


            <p>
              Completa el formulario de inscripción para registrar tus datos
              y recibir información sobre fechas, desarrollo y certificación
              del curso.
            </p>



            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="curso-final-button"
            >
              Inscribirme por WhatsApp
            </a>


            <Link
              href="/"
              className="curso-back-home"
            >
              ← Volver al inicio
            </Link>


          </div>


        </section>


      </main>

    </>

  );

}