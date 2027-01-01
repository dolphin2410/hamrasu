import { createClient, type Session } from "@supabase/supabase-js";
import { DangerButton, SecondaryButton } from "../components/Button";
import Navbar from "../components/Navbar";

import styles from "./JoinPage.module.css";
import { useEffect, useRef, useState } from "react";
import { addPartyRecord, getAllRecords, getUserMap, PartyObject, removePartyRecord } from "../util/database";
import clsx from "clsx";

const supabaseUrl = "https://irzabsmohimbxzyofkeb.supabase.co";
const supabaseKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlyemFic21vaGltYnh6eW9ma2ViIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA5NDM3ODYsImV4cCI6MjA5NjUxOTc4Nn0.Ydl-F-N_Wh_5qucrwLWB3uwol1p1Eiq33bjQtMTa_NU";
const client = createClient(supabaseUrl, supabaseKey);

export default function JoinPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [loginRequired, setLoginRequired] = useState(false);

  const [lectures, setLectures] = useState<Map<string, PartyObject>>(new Map());
  const [myLectures, setMyLectures] = useState<PartyObject[]>([]);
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
        if (loginRequired) {
          alert("로그인 후 이용해 주세요.");
          window.location.href = "/";
          return;
        }
      } else {
        setSession(session);
      }

      const userMap = await getUserMap()
      const partiesMap = await getAllRecords(userMap)

      setLectures(partiesMap)
    });
  }, [client, loginRequired]);

  useEffect(() => {
    (async () => {
      if (!session) return
      const records = await getAllRecords(await getUserMap())
      const myParties: PartyObject[] = Array.from(records.entries())
        .filter(x => x[1].leader_id === session.user.id || x[1].mates_ids.includes(session.user.id))
        .map(x => x[1])
      
      console.log(myParties)
      setMyLectures(myParties)
    })()
  }, [session])

  async function joinParty(lecture: string, professor: string, time: string) {
    if (!session && !loginRequired) {
      setLoginRequired(true)
      return;
    }

    const targetEntry = lectures.get(`${professor}|${lecture}`)
    if (targetEntry?.leader_id === session?.user.id || targetEntry?.mates_ids.includes(session?.user.id!!)) {
      alert('이미 참가한 파티입니다.')
      return
    }

    const result = await addPartyRecord(professor, lecture, session?.user.id!!, time)

    if (result) {
      alert('파티에 참가하였습니다!')
    } else {
      alert('오류가 발생하였습니다.')
    }

    window.location.reload()
  }

  return (
    <>
      <Navbar />
      <h2 className={styles.pageTitle}>파티 가입하기</h2>
      <div className={styles.joinPageWrap}>
        {Array.from(lectures.values()).map((lecture, index) => (
          <div className={styles.podCard} key={index}>
            <div className={styles.podInfo}>
              <h2 className={styles.podTitle}>{lecture.lecture_name}</h2>
              <div className={styles.podDetails}>
                <div className={styles.podInstructor}>
                  {lecture.professor} 교수
                </div>
                <div className={styles.time}>{Array.from(new Set(lecture.time.split("/"))).join(' ')}</div>
              </div>
              <div className={styles.podColleagueList}>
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
              {
                myLectures.find(x => x.professor === lecture.professor && x.lecture_name === lecture.lecture_name) ? 
                <SecondaryButton data-disabled onClick={() => renderModal(lecture)}>
                  이미 가입함
                </SecondaryButton>
                :
                <SecondaryButton onClick={() => joinParty(lecture.lecture_name, lecture.professor, lecture.time)}>
                  가입하기
                </SecondaryButton>
              }
            </div>
          </div>
        ))}
      </div>
      <span className={styles.createPod}>
        원하는 파티가 없나요?&nbsp;
        <a href="/create" className={styles.createPodLink}>
          직접 만들기
        </a>
      </span>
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
