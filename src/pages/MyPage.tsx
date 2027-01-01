import Navbar from "../components/Navbar";
import styles from "./MyPage.module.css";

import { createClient, type Session } from "@supabase/supabase-js";
import { useEffect, useRef, useState } from "react";
import { getAllRecords, getUserMap, PartyObject, removePartyRecord } from "../util/database";
import { PrimaryButton, SecondaryButton, DangerButton } from "../components/Button";
import clsx from "clsx";

const supabaseUrl = "https://irzabsmohimbxzyofkeb.supabase.co";
const supabaseKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlyemFic21vaGltYnh6eW9ma2ViIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA5NDM3ODYsImV4cCI6MjA5NjUxOTc4Nn0.Ydl-F-N_Wh_5qucrwLWB3uwol1p1Eiq33bjQtMTa_NU";
const client = createClient(supabaseUrl, supabaseKey);

export default function MyPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [username, setUsername] = useState("내");
  const [lectures, setLectures] = useState<Map<string, PartyObject> | null>(null);
  const [myLectures, setMyLectures] = useState<Map<string, PartyObject> | null>(null);
  const [currLecture, setCurrLecture] = useState<PartyObject | null>(null)

  const modalRef = useRef<HTMLDivElement>(null)
  const unmodalRef = useRef<HTMLDivElement>(null)

  const toggleModal = () => {
    modalRef.current?.classList.add(styles.hidden)
    unmodalRef.current?.classList.add(styles.hidden)
  }

  const renderModal = (lecture: PartyObject) => {
    modalRef.current?.classList.remove(styles.hidden)
    unmodalRef.current?.classList.remove(styles.hidden)
    setCurrLecture(lecture)
  }

  const leaveCurrentLecture = async () => {
    if (!currLecture || !session) {
      return
    }

    const res = confirm('탈퇴 후 파티 참가하기에서 다시 참가하실 수 있습니다. 탈퇴 하시겠습니까?')

    if (!res) return

    const isSuccess = await removePartyRecord(currLecture.professor, currLecture.lecture_name, session.user.id)

    if (isSuccess) {
      alert('성공적으로 탈퇴하였습니다')
    } else {
      alert('오류가 발생하였습니다')
    }

    window.location.reload()
  }

  useEffect(() => {
    client.auth.getSession().then(async ({ data: { session } }) => {
      if (!session) {
        alert("로그인 후 이용해 주세요.");
        window.location.href = "/";
        return;
      }

      setSession(session);

      const usersMap = await getUserMap();
      const partiesMap = await getAllRecords(usersMap);

      setLectures(partiesMap);
      setUsername(usersMap.get(session.user.id)!!.name + "의");
    });
  }, [client]);

  useEffect(() => {
    if (!lectures || lectures.size === 0)
        return

    const myLecturesMap = new Map();

    lectures.forEach((v, k) => {
      if (
        v.leader_id === session?.user.id ||
        v.mates_ids.includes(session?.user.id!!)
      ) {
        myLecturesMap.set(k, v);
      }
    });

    setMyLectures(myLecturesMap);
  }, [lectures]);

  return (
    <>
      <Navbar />
      {lectures && <h2 className={styles.pageTitle}>{username} 파티</h2>}
      <div className={styles.homepageLoginWrap} data-no-item={!myLectures}>
        {lectures && !myLectures && (
            <div className={styles.raonraindiv}>
                <img src="/raonrain.jpeg" width={200} />
                아직 아무것도 없어요
                <PrimaryButton onClick={() => (window.location.href = "/join")}>
                    파티 참가하기
                </PrimaryButton>
                <SecondaryButton onClick={() => (window.location.href = "/create")}>
                    파티 생성하기
                </SecondaryButton>
            </div>)}

        {lectures && myLectures && Array.from(myLectures.values()).map((lecture, index) => {
          return (
            <div className={styles.podCard} key={index}>
              <div className={styles.podInfo}>
                <h2 className={styles.podTitle}>{lecture.lecture_name}</h2>
                <div className={styles.podDetails}>
                  <div className={styles.podInstructor}>
                    {lecture.professor} 교수
                  </div>
                  <div className={styles.time}>
                    {Array.from(new Set(lecture.time.split("/"))).join(" ")}
                  </div>
                </div>
                <div>
                  {[lecture.leader, ...(lecture.mates.slice(0, 2) || [])].map(
                    (name, idx) => {
                      const isVerified =
                        idx === 0
                          ? lecture.leader_verified
                          : lecture.mates_verified[idx - 1];

                      return (
                        <span
                          key={idx}
                          data-verified={isVerified}
                          data-tooltip={
                            !isVerified
                              ? "아직 승인 되지 않은 사용자 입니다."
                              : ""
                          }
                        >
                          {name}{idx !== lecture.mates.length && ' '}
                        </span>
                      );
                    },
                  )}
                  {lecture.mates.length > 2 && <span>외 {lecture.mates.length - 2}인</span>}
                </div>
                <div className={styles.podMore} onClick={() => renderModal(lecture)}>
                  자세히 보기
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div className={clsx(styles.unmodal, styles.hidden)} ref={unmodalRef} onClick={toggleModal}></div>
      <div className={clsx(styles.modal, styles.hidden)} ref={modalRef}>
        <div className={styles.modalTop}>
          <h2 className={styles.modalTitle}>가입 명단</h2>
          <h2 className={styles.modalExit} onClick={toggleModal}>X</h2>
        </div>
        <ul className={styles.modalList}>
          {currLecture && [currLecture.leader, ...currLecture.mates].map(mate => <li className={styles.modalListItem} key={mate}>{mate}</li>)}
          {currLecture && <li className={clsx(styles.modalListItem, styles.lectureExitButtonWrapper)}><DangerButton onClick={leaveCurrentLecture}>탈퇴하기</DangerButton></li>}
          {!currLecture && <li className={styles.modalListItem}>잘못된 접근 경로</li>}
        </ul>
      </div>
    </>
  );
}