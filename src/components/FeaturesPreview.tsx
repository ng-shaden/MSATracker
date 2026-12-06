import {useEffect, useRef, useState} from 'react';
import CardSwap, {type CardSwapHandle} from './reactbits/CardSwap/CardSwap.tsx';
import TextType from './reactbits/TextType/TextType.tsx';
import {Box, Typography} from "@mui/material";

interface FeaturesPreviewProps {
    features: { title: string; image: string }[];
}

export default function FeaturesPreview({features}: FeaturesPreviewProps) {
    const [active, setActive] = useState(0);
    const swap = useRef<CardSwapHandle>(null);
    const wrap = useRef<HTMLDivElement>(null);

    // The wheel handler is attached once, so it reads the latest values from refs
    const activeRef = useRef(0);
    activeRef.current = active;
    const lastIndex = features.length - 1;

    // Wheel => next/prev (native listener so preventDefault works).
    // At the first/last card we let the page scroll normally, so the section isn't a scroll trap.
    useEffect(() => {
        const el = wrap.current;
        if (!el) return;
        let locked = false;
        const onWheel = (e: WheelEvent) => {
            const down = e.deltaY > 0;
            if (down && activeRef.current === lastIndex) return; // release scroll at the end
            if (!down && activeRef.current === 0) return;        // release scroll at the start
            e.preventDefault();
            if (locked || Math.abs(e.deltaY) < 20) return;
            locked = true;
            setTimeout(() => {
                locked = false;
            }, 700);
            if (down) swap.current?.next();
            else swap.current?.prev();
        };
        el.addEventListener('wheel', onWheel, {passive: false});
        return () => el.removeEventListener('wheel', onWheel);
    }, [lastIndex]);

    return (
        <Box ref={wrap} display={"flex"} flexDirection={{xs: 'column', md: 'row'}}
             alignItems={"center"} height={600} justifyContent="space-around">
            <Box sx={{flex: '0 0 auto', width: {xs: '100%', md: 700}, minHeight: {md: 96}}}>
                <Typography variant={"h4"}>Features</Typography>
                <Typography variant={"h3"} style={{fontWeight: 600, minHeight: 48}}>
                    <TextType
                        key={active}                 // remount => types the new title
                        text={features[active]?.title ?? ''}
                        loop={false}
                        typingSpeed={75}
                        typeEffect="fade"
                        mistakes={0}
                        cursorStyle="bar"
                        cursorGlide
                        showCursor
                    />
                </Typography>
                <Typography variant={"subtitle2"} mt={3} color={"textSecondary"}>And more features on the way.</Typography>

            </Box>

            <Box sx={{flex: '0 0 auto', width: {xs: '100%', md: 800}, minWidth: 0, alignSelf: 'stretch'}} zIndex={3}>
                <CardSwap
                    width={600}
                    height={340}
                    ref={swap}
                    items={features}
                    autoplay={false}             // user-driven; remove to keep the 4s timer
                    onChange={setActive}         // index of the new front card
                    onCardClick={i => {
                        if (i === active) swap.current?.next(); // click front card => next
                    }}
                />
            </Box>
        </Box>
    );
}