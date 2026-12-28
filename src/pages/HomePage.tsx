import clsx from "clsx";
import { PrimaryButton, SecondaryButton } from "../components/Button";
import Navbar from "../components/Navbar";

import styles from "./HomePage.module.css";

export default function HomePage() {
  return (
    <>
      <Navbar />
      <section id="explanation">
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
              <span className={styles.susinpot}>[27-1]</span>
              <span>수강신청 팟</span>
              {/* <span className={styles.underline}>-</span>
              [27-1] 수강신청, 같이해요! */}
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
    </>
  );
}