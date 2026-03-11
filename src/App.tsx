import { useEffect, useRef, useState } from 'react'
import './App.css'

type QuizOption = {
  text: string
  correct: boolean
  image?: string
}

type QuizQuestion = {
  id: number
  type: 'image' | 'text'
  question: string
  image?: string
  options: QuizOption[]
  explanation: string
  wrongExplanation: string
}

type FeedbackState = 'correct' | 'incorrect' | null

const quizDatabase: Record<string, QuizQuestion[]> = {
  qr1: [
    {
      id: 1,
      type: 'image',
      question: 'Manakah tindakan yang benar untuk menjaga lingkungan agar tidak banjir?',
      image:
        'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&q=80&w=500',
      options: [
        { text: 'Membuang sampah ke sungai', correct: false },
        { text: 'Menanam pohon di halaman', correct: true },
        { text: 'Menebang pohon sembarangan', correct: false },
      ],
      explanation: 'Hebat! Menanam pohon membantu menyerap air hujan ke dalam tanah.',
      wrongExplanation:
        'Ingat, sampah di sungai bisa menyumbat aliran air dan menyebabkan banjir. Pohonlah yang membantu kita!',
    },
    {
      id: 2,
      type: 'text',
      question: 'Sampah manakah yang bisa membusuk dan jadi pupuk alami?',
      options: [
        {
          text: 'Botol Plastik',
          correct: false,
          image:
            'https://images.unsplash.com/photo-1581783342308-f792dbdd27c5?auto=format&fit=crop&q=80&w=500',
        },
        {
          text: 'Sisa Buah dan Sayur',
          correct: true,
          image:
            'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?auto=format&fit=crop&q=80&w=500',
        },
        {
          text: 'Kaleng Minuman',
          correct: false,
          image:
            'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&q=80&w=500',
        },
      ],
      explanation: 'Betul! Sampah organik seperti sisa makanan bisa diolah jadi kompos.',
      wrongExplanation:
        'Plastik dan kaleng butuh ratusan tahun untuk hancur. Sisa makananlah yang bisa jadi pupuk.',
    },
  ],
  qr2: [
    {
      id: 1,
      type: 'image',
      question: 'Lihat gambar ini. Apa yang terjadi jika hutan digunduli?',
      image:
        'https://images.unsplash.com/photo-1583000494480-16447c21448b?auto=format&fit=crop&q=80&w=500',
      options: [
        { text: 'Udara jadi segar', correct: false },
        { text: 'Tanah longsor', correct: true },
        { text: 'Banyak hewan datang', correct: false },
      ],
      explanation:
        'Tepat sekali. Tanpa akar pohon, tanah mudah terbawa air hujan dan menyebabkan longsor.',
      wrongExplanation:
        'Hutan gundul justru membuat udara panas dan hewan kehilangan rumahnya.',
    },
    {
      id: 2,
      type: 'text',
      question:
        'Apa yang harus kita lakukan jika melihat orang membuang sampah sembarangan?',
      options: [
        { text: 'Ikut membuang sampah', correct: false },
        { text: 'Menegur dengan sopan', correct: true },
        { text: 'Membiarkannya saja', correct: false },
      ],
      explanation:
        'Bagus! Menegur dengan sopan membantu orang lain sadar akan kebersihan.',
      wrongExplanation:
        'Jika dibiarkan, lingkungan kita akan kotor. Menegur dengan sopan adalah cara pahlawan alam!',
    },
  ],
}

function App() {
  const [qrId, setQrId] = useState('qr1')
  const [currentIndex, setCurrentIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [feedback, setFeedback] = useState<FeedbackState>(null)
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null)
  const [isFinished, setIsFinished] = useState(false)
  const bopRef = useRef<HTMLAudioElement>(null)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const id = params.get('id')
    if (id && quizDatabase[id]) {
      setQrId(id)
    }
  }, [])

  const currentQuestions = quizDatabase[qrId] ?? []
  const currentQuestion = currentQuestions[currentIndex]

  if (currentQuestions.length === 0 || !currentQuestion) {
    return (
      <main className="quiz-page">
        <section className="quiz-card quiz-card--center">
          <p className="finish-icon">🤔</p>
          <h1 className="quiz-title">Kuis belum ditemukan</h1>
          <p className="quiz-note">Coba cek lagi link kuisnya ya.</p>
        </section>
      </main>
    )
  }

  const handleAnswer = (isCorrect: boolean, idx: number) => {
    const bop = bopRef.current
    if (bop) {
      bop.currentTime = 0
      void bop.play().catch(() => undefined)
    }
    setSelectedIdx(idx)
    if (isCorrect) {
      setScore((prev) => prev + 1)
      setFeedback('correct')
      return
    }
    setFeedback('incorrect')
  }

  const handleNext = () => {
    setFeedback(null)
    setSelectedIdx(null)
    if (currentIndex + 1 < currentQuestions.length) {
      setCurrentIndex((prev) => prev + 1)
      return
    }
    setIsFinished(true)
  }

  const progress = ((currentIndex + 1) / currentQuestions.length) * 100
  const hasImageOptions = currentQuestion.options.some((option) => Boolean(option.image))

  const bopSound = (
    <audio
      ref={bopRef}
      preload="auto"
      src="https://assets.codepen.io/3685267/tada.mp3"
    />
  )

  if (isFinished) {
    return (
      <>
        {bopSound}
        <main className="quiz-page">
          <section className="quiz-card quiz-card--center">
            <p className="finish-icon">🏆</p>
            <p className="quiz-badge">Misi Selesai</p>
            <h1 className="quiz-title">Kamu Hebat!</h1>
            <p className="quiz-note">
              Kamu menjawab benar <strong>{score}</strong> dari{' '}
              <strong>{currentQuestions.length}</strong> soal.
            </p>
            <div className="quiz-message">
              {score === currentQuestions.length
                ? 'Sempurna! Kamu benar-benar Pahlawan Alam Sejati.'
                : 'Keren! Terus belajar menjaga bumi lewat aksi kecil setiap hari.'}
            </div>
            <button className="action-btn" onClick={() => window.location.reload()}>
              Main Lagi Yuk
            </button>
          </section>
        </main>
      </>
    )
  }

  return (
    <>
      {bopSound}
      <main className="quiz-page">
        <section className="quiz-card">
          <p className="floating-icon floating-icon--one" aria-hidden="true">
            ☁️
          </p>
          <p className="floating-icon floating-icon--two" aria-hidden="true">
            🌳
          </p>
          <header className="quiz-top">
            <div className="progress-track">
              <div className="progress-value" style={{ width: `${progress}%` }} />
            </div>
            <div className="quiz-meta">
              <p className="quiz-index">
                Soal {currentIndex + 1} dari {currentQuestions.length}
              </p>
              <p className="quiz-score">⭐ {score}</p>
            </div>
          </header>

          <article className="quiz-content">
            <p className="helper-text">Pilih satu jawaban yang paling benar ya.</p>
            <h2 className="question-title">{currentQuestion.question}</h2>

            {currentQuestion.type === 'image' && currentQuestion.image && (
              <figure className="question-image-wrap">
                <img
                  className="question-image"
                  src={currentQuestion.image}
                  alt="Ilustrasi soal kuis"
                />
              </figure>
            )}

            <div className={`options ${hasImageOptions ? 'options--image' : ''}`}>
              {currentQuestion.options.map((option, idx) => {
                const isCorrectOption = feedback !== null && option.correct
                const isSelectedWrong = feedback === 'incorrect' && selectedIdx === idx
                const isMuted = feedback !== null && !isCorrectOption && !isSelectedWrong

                return (
                  <button
                    key={`${currentQuestion.id}-${option.text}`}
                    className={`option-btn ${
                      hasImageOptions ? 'option-btn--image' : ''
                    } ${
                      isCorrectOption
                        ? 'option-btn--correct'
                        : isSelectedWrong
                          ? 'option-btn--wrong'
                          : isMuted
                            ? 'option-btn--muted'
                            : ''
                    }`}
                    disabled={feedback !== null}
                    onClick={() => handleAnswer(option.correct, idx)}
                  >
                    {hasImageOptions && option.image ? (
                      <>
                        <span className="option-thumb" aria-hidden="true">
                          <img src={option.image} alt="" />
                        </span>
                        <span className="option-label">{option.text}</span>
                      </>
                    ) : (
                      <span className="option-copy">
                        <span className="option-badge">{String.fromCharCode(65 + idx)}</span>
                        {option.text}
                      </span>
                    )}
                    <span className="option-mark">
                      {isCorrectOption ? '✅' : isSelectedWrong ? '❌' : ''}
                    </span>
                  </button>
                )
              })}
            </div>
          </article>

          {feedback && (
            <section className="feedback-layer" aria-live="polite">
              <p className="feedback-emoji">{feedback === 'correct' ? '🎉' : '💡'}</p>
              <h3 className="feedback-title">
                {feedback === 'correct' ? 'Benar Sekali!' : 'Hampir Benar'}
              </h3>
              <p className="feedback-text">
                {feedback === 'correct'
                  ? currentQuestion.explanation
                  : currentQuestion.wrongExplanation}
              </p>
              <button className="action-btn" onClick={handleNext}>
                Lanjut Soal Berikutnya
              </button>
            </section>
          )}
        </section>
      </main>
    </>
  )
}

export default App
