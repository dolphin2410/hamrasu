import { createClient, type Session } from "@supabase/supabase-js";
import styles from "./Navbar.module.css";
import { useEffect, useState } from "react";
import { isUserRegistered, registerUser } from "../util/database";
import { FaGoogle } from "react-icons/fa";
import clsx from "clsx";

const supabaseUrl = "https://irzabsmohimbxzyofkeb.supabase.co";
const supabaseKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlyemFic21vaGltYnh6eW9ma2ViIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA5NDM3ODYsImV4cCI6MjA5NjUxOTc4Nn0.Ydl-F-N_Wh_5qucrwLWB3uwol1p1Eiq33bjQtMTa_NU";
const client = createClient(supabaseUrl, supabaseKey);

export default function Navbar() {
  const [session, setSession] = useState<Session | null>(null);

  async function signInWithGoogle() {
    await client.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: "https://hamrasu.netlify.app/",
        // redirectTo: "http://localhost:8888",
      },
    });
  }

  async function signOut() {
    await client.auth.signOut();
    setSession(null);
    if (window.location.pathname == "/") {
        window.location.reload()
    }
    window.location.href = "/"
  }

  useEffect(() => {
    client.auth.getSession().then(async ({ data: { session } }) => {
      if (!session) {
        setSession(null);
        return;
      }

      if (session?.user.email?.endsWith('@snu.ac.kr')) {
        setSession(session);

        if (!(await isUserRegistered(session.user.id))) {
          const metadata = session.user.user_metadata.name.split(" / ")
          const name = metadata[0];

          const results = await registerUser(session.user.id, name)
          if (!results) {
              alert('오류가 발생했습니다!')
          }
        }
      } else {
        await client.auth.signOut();
        alert("서울대학교 이메일로 로그인해 주세요.");
        setSession(null);
      }
    });
  }, [client]);

  function onBurgerClick() {
    document.querySelector("#navGroupContents")?.classList.toggle(styles.hidden)
  }

  return (
    <nav className={styles.navbar}>
      <h1 className={styles.title} onClick={() => window.location.href = "/"}><img src="/raonface.jpeg" width={70} />함라수</h1>
      <div className={styles.navGroup}>
        <span id="burger" onClick={onBurgerClick} className={styles.burger}>
          <span></span>
          <span></span>
          <span></span>
          </span>
        <span id="navGroupContents" data-single={!session} className={clsx(styles.navGroupContents, styles.hidden)}>
          {session && <span className={styles.defaultNavButton} onClick={() => window.location.href = "/join"}>
            📩 파티 참가하기
          </span>}
          {session && <span className={styles.defaultNavButton} onClick={() => window.location.href = "/create"}>
            ✨ 파티 만들기
          </span>}
          {session ? 
            window.location.pathname !== "/mypage" ? (
              <span className={styles.user} onClick={() => window.location.href = "/mypage"}>
                🦁 마이페이지
              </span>
            ) : (
              <span className={styles.user} onClick={signOut}>
                🔑 로그아웃
              </span>
            ) : (
              <span className={styles.user} onClick={signInWithGoogle}>
                <FaGoogle />&nbsp;스누메일 로그인
              </span>
            )}
          </span>
        </div>
    </nav>
  );
}
