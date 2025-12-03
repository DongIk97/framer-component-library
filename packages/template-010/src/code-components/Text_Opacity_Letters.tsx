import { addPropertyControls, ControlType } from "framer"
import { motion, useScroll, useTransform } from "framer-motion"
import { useRef, useEffect } from "react"

const EachCharacter = ({
    char,
    start,
    end,
    progress,
    duration,
    easing,
    index,
    transitionStartIndex,
}) => {
    const colorProgress = useTransform(
        progress,
        [start, end],
        ["#666666", "#FFFFFF"]
    )
    const initialColor = index < transitionStartIndex ? "#FFFFFF" : "#666666"
    return (
        <motion.span
            style={{
                color:
                    index < transitionStartIndex ? initialColor : colorProgress,
            }}
            transition={{ duration: duration, ease: easing }}
        >
            {char}
        </motion.span>
    )
}

const EachWord = ({
    word,
    progress,
    starting,
    ending,
    duration,
    easing,
    transitionStartIndex,
    currentCharacterIndex,
}) => {
    const characters = word.split("")
    const wordLength = word.length
    const amount = ending - starting
    const step = amount / wordLength
    return (
        <motion.span>
            {characters.map((char, idx) => {
                const charStart = starting + step * idx
                const charEnd = starting + step * (idx + 1)
                return (
                    <EachCharacter
                        key={idx}
                        char={char}
                        start={charStart}
                        end={charEnd}
                        progress={progress}
                        duration={duration}
                        easing={easing}
                        index={currentCharacterIndex + idx}
                        transitionStartIndex={transitionStartIndex}
                    />
                )
            })}
            &nbsp;
        </motion.span>
    )
}

export default function Text_Color_Letters(props) {
    const {
        text,
        duration,
        easing,
        fontSize,
        lineHeight,
        letterSpacing,
        paragraphAlign,
        transitionStartIndex,
        fontFamily,
        fontWeight,
    } = props
    const words = text.split(" ")
    const totalWords = words.length
    const ref = useRef(null)
    const { scrollYProgress } = useScroll({
        target: ref,
        offset: ["start 0.75", "start 0.15"],
    })

    useEffect(() => {
        const style = document.createElement("style")
        style.appendChild(
            document.createTextNode(`
            @import url('https://fonts.googleapis.com/css2?family=${fontFamily.replace(/ /g, "+")}:wght@400;500;700&display=swap');
        `)
        )
        document.head.appendChild(style)

        return () => {
            document.head.removeChild(style)
        }
    }, [fontFamily])

    let currentCharacterIndex = 0

    return (
        <p
            ref={ref}
            style={{
                fontFamily: `${fontFamily}, sans-serif`,
                fontSize: `${fontSize}px`,
                fontWeight: fontWeight,
                color: "#666666",
                display: "flex",
                flexWrap: "wrap",
                lineHeight: `${lineHeight}px`,
                letterSpacing: `${letterSpacing}px`,
                justifyContent: paragraphAlign,
                margin: 0,
            }}
        >
            {words.map((word, idx) => {
                const starting = idx / totalWords
                const ending = (idx + 1) / totalWords
                const wordLength = word.length
                const startIdx = currentCharacterIndex
                currentCharacterIndex += wordLength + 1 // Including space

                return (
                    <EachWord
                        key={idx}
                        word={word}
                        progress={scrollYProgress}
                        starting={starting}
                        ending={ending}
                        duration={duration}
                        easing={easing}
                        transitionStartIndex={transitionStartIndex}
                        currentCharacterIndex={startIdx}
                    />
                )
            })}
        </p>
    )
}

addPropertyControls(Text_Color_Letters, {
    text: {
        title: "Text",
        type: ControlType.String,
        defaultValue: "Hello Text",
    },
    fontFamily: {
        title: "Font Family",
        type: ControlType.String,
        defaultValue: "Urbanist",
    },
    fontSize: {
        title: "Font Size",
        type: ControlType.Number,
        defaultValue: 48,
        min: 10,
        max: 100,
    },
    fontWeight: {
        title: "Font Weight",
        type: ControlType.Enum,
        options: ["400", "500", "700"],
        optionTitles: ["Regular", "Medium", "Bold"],
        defaultValue: "400",
    },
    lineHeight: {
        title: "Line Height",
        type: ControlType.Number,
        defaultValue: 60,
        min: 10,
        max: 100,
    },
    letterSpacing: {
        title: "Letter Spacing",
        type: ControlType.Number,
        defaultValue: -3,
        min: -10,
        max: 10,
    },
    paragraphAlign: {
        title: "Paragraph Align",
        type: ControlType.Enum,
        options: ["flex-start", "center", "flex-end"],
        optionTitles: ["Left", "Center", "Right"],
        defaultValue: "center",
    },
    duration: {
        title: "Duration",
        type: ControlType.Number,
        defaultValue: 0.3,
        min: 0.1,
        max: 3,
        step: 0.1,
    },
    easing: {
        title: "Easing",
        type: ControlType.Enum,
        options: ["easeInOut", "easeIn", "easeOut", "linear"],
        optionTitles: ["Ease In Out", "Ease In", "Ease Out", "Linear"],
        defaultValue: "easeInOut",
    },
    transitionStartIndex: {
        title: "Transition Start Index",
        type: ControlType.Number,
        defaultValue: 22,
        min: 0,
        max: 1000,
    },
})

