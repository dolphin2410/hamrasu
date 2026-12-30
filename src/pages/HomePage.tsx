import clsx from "clsx";
import { PrimaryButton, SecondaryButton } from "../components/Button";
import Navbar from "../components/Navbar";

import styles from "./HomePage.module.css";
import WiggleHelp from "../components/WiggleHelp";
import WiggleHelpStyles from "../components/WiggleHelp.module.css"
import { useEffect, useRef } from "react";

export default function HomePage() {
  const modalRef = useRef<HTMLDivElement>(null)
  const unmodalRef = useRef<HTMLDivElement>(null)
  const notAgainRef = useRef<HTMLInputElement>(null)

  const toggleModal = () => {
    modalRef.current?.classList.add(styles.hidden)
    unmodalRef.current?.classList.add(styles.hidden)

    notAgainRef.current?.checked && localStorage.setItem('temp001', 'true')
  }

  useEffect(() => {
    if (document.referrer.startsWith('http://localhost') || document.referrer.startsWith('https://hamrasu.netlify.app')) {
      return
    }
    
    if (localStorage.getItem('temp001') === null) {
      modalRef.current?.classList.remove(styles.hidden)
      unmodalRef.current?.classList.remove(styles.hidden)
    }
  }, [])

  useEffect(() => {
    window.addEventListener('scroll', () => {
        if (window.scrollY >= 200) {
            (document.getElementsByClassName(WiggleHelpStyles.wiggle_help_container)[0] as HTMLElement).style["display"] = "none"
        } else {
            (document.getElementsByClassName(WiggleHelpStyles.wiggle_help_container)[0] as HTMLElement).style["display"] = "flex"
        }
    })
  }, [])

  return (
    <>
      <Navbar />
      <div className={styles.container}>
        <section id="first">
          <div className={styles.sectionGrid}>
            <div className={clsx(styles.sectionWrapFirst, styles.hamrasuTitle)}>
              <span className={styles.jackpotAnimationFixed}>함</span>
              <span className={styles.jackpotAnimation}>
                <span>라</span>
                <span>🦁</span>
                <span>{'{라온의}'}</span>
                <span>{'{즐거운}'}</span>
                <span>라</span>
              </span>
              <span className={styles.jackpotAnimationFixed}>수</span>
            </div>
            <div className={clsx(styles.sectionWrapSecond, styles.hamrasuDescription)}>
                <span>📆</span>
                <span><span className={styles.raoni}>라오니</span>와 함께하는</span>
                <span className={styles.susinpot}>[27-1학기]</span>
                <span>수강신청</span>
            </div>
          </div>
        </section>
        <section id="second">
          <div className={styles.sectionGrid}>
            <div className={clsx(styles.sectionWrapFirst, styles.whatis)}>
              <h1 className={styles.title}>[<span className={styles.raoni}>함라수</span>란?]</h1>
              <h2 className={styles.subtitle}>함께 수업을 듣고 싶은 라오니들을 위한 <br/>수요조사 플랫폼! <br/><br/> 같은 수업, 같은 분반</h2>
              <h2 className={styles.subtitle}></h2>
            </div>
            <div className={clsx(styles.sectionWrapSecond, styles.howto)}>
              <h1 className={styles.title}>[<span className={styles.raoni}>사용법</span>]</h1>
              <h2 className={styles.subtitle}>1. 스누메일로 로그인 (재학생 인증)</h2>
              <h2 className={styles.subtitle}>2. 홈 &rarr; 파티 참가하기 후 원하는 파티 클릭</h2>
              <h2 className={styles.subtitle}>3. 없다면, 홈 &rarr; 파티 만들기 후 원하는 강의 검색</h2>
              <h2 className={styles.subtitle}>4. 홈 &rarr; 마이페이지에서 내 파티 확인</h2>
              <h2 className={styles.subtitle}></h2>
              <h2 className={styles.subtitle}></h2>
            </div>
          </div>
        </section>
        <div className={styles.boxWindowWrap}>
          <div className={styles.boxWindow}>
            <div>봄학기, 수업을 함께할 사람을 찾습니다.</div>
            <div className={styles.buttonGroup}>
              <PrimaryButton onClick={() => (window.location.href = "/join")}>
                파티 참가하기
              </PrimaryButton>
              <SecondaryButton onClick={() => (window.location.href = "/create")}>
                파티 만들기
              </SecondaryButton>
            </div>
          </div>
        </div>
      </div>
      <div className={styles.footer}>
        <div className={styles.footerContents}>
          <a href="https://raw.githubusercontent.com/dolphin2410/hamrasu/refs/heads/main/privacy.md" className={styles.highlighted}>개인정보 처리 방침</a>
          <a href="https://instagram.com/snucls_raon" className={styles.normalFooter}>라온반 인스타그램</a>
          <a href="https://github.com/dolphin2410/hamrasu/" className={styles.normalFooter}>함라수 GitHub</a>
        </div>
        <span className={styles.copyrightFooter}>
          Copyright &copy; 2026-2027 SNUCLS_RAON. Licensed under the GNU GPL v3.0.
        </span>
      </div>
      <WiggleHelp />
      <div className={clsx(styles.unmodal, styles.hidden)} ref={unmodalRef} onClick={toggleModal}></div>
      <div className={clsx(styles.modal, styles.hidden)} ref={modalRef}>
        <div className={styles.modalTop}>
          <h2 className={styles.modalTitle}>이벤트</h2>
        </div>
        <div className={styles.modalContent}>
          대충 홍보 이미지
        </div>
        <div className={styles.modalFooter}>
          <span className={styles.notAgainWrapper}>
            <label htmlFor="notagain">다시 보지 않기</label>
            <input type="checkbox" ref={notAgainRef} id="notagain" />
          </span>
          <span className={styles.modalExit} onClick={toggleModal}>닫기</span>
        </div>
      </div>
    </>
  );
}