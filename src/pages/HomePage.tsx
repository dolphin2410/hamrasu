import { PrimaryButton, SecondaryButton } from "../components/Button";
import Navbar from "../components/Navbar";

import styles from "./HomePage.module.css";

export default function HomePage() {
  return (
    <>
      <Navbar />
      <div className={styles.boxWindowWrap}>
        <div className={styles.boxWindow}>
          <div>가을학기, 수업을 함께할 사람을 찾습니다.</div>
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