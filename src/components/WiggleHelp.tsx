import downscroll from "../assets/downscroll.svg"
import WiggleHelpStyles from "./WiggleHelp.module.css"

function WiggleHelp() {
    return (
        <div className={WiggleHelpStyles.wiggle_help_container}>
            <img src={downscroll} alt="" />
        </div>
    )
}

export default WiggleHelp