import {type ReactNode, useEffect, useRef, useState} from 'react';
import CardSwap, {type CardSwapHandle} from './reactbits/card-swap/CardSwap.tsx';
import TextType from './reactbits/text-type/TextType.tsx';
import {Box, Typography} from "@mui/material";

interface FeaturesPreviewProps {
    features: { title: string; image: string, icon?: ReactNode; }[];
}

export default function FeaturesPreview({features}: FeaturesPreviewProps) {
    const [active, setActive] = useState(0);
    const swap = useRef<CardSwapHandle>(null);
    const wrap = useRef<HTMLDivElement>(null);

    // The wheel handler is attached once, so it reads the latest values from refs
    const activeRef = useRef(0);

    const lastIndex = features.length - 1;

    useEffect(() => {
        activeRef.current = active;
    }, [active]);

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
        <Box ref={wrap} display={"flex"} flexDirection={{xs: 'column', lg: 'row'}}
             alignItems={"center"} height={{sm: 1000, lg: 600}} justifyContent="space-around" gap={{xs: 5, lg: 0}}
             py={{xs: 6, sm: 0}}
             bgcolor={"background.paper"}>
            <Box sx={{
                flex: '0 0 auto',
                width: {xs: '90%', lg: 400, xl: 600},
                minHeight: {md: 96},
                ml: {xs: 0, md: 10, lg: 10},
                mr: {xs: 0},
                mt: {xs: 5, sm: 10, lg: 0}
            }}>
                <Typography variant={"h4"} fontSize={{xs: "1.5rem", sm: "2.1rem", md: "2.1rem"}}>Features</Typography>
                <Typography variant={"h3"} fontSize={{xs: "2rem", sm: "3rem", md: "3rem"}}
                            style={{fontWeight: 600, display: 'grid'}}
                >
                    {/* Ghost titles: invisible, but they reserve the tallest possible height */}
                    {features.map((f, i) => (
                        <span
                            key={i}
                            aria-hidden="true"
                            style={{gridArea: '1 / 1', visibility: 'hidden', pointerEvents: 'none'}}
                        >
                        {f.title}
                        </span>
                    ))}

                    <span style={{gridArea: '1 / 1'}}>
                        <TextType
                            key={active} // remount => types the new title
                            text={features[active]?.title ?? ''}
                            loop={false}
                            typingSpeed={75}
                            typeEffect="fade"
                            mistakes={0}
                            cursorStyle="bar"
                            cursorGlide
                            showCursor
                        />
                    </span>
                </Typography>
                <Typography variant={"subtitle2"} mt={6} color={"textSecondary"}
                            fontSize={{xs: "0.8rem", sm: "1rem", md: "0.9rem"}}>
                    And more on the way.
                </Typography>
            </Box>

            <Box sx={{flex: '0 0 auto', width: {xs: '100%', lg: 700, xl: 800}, minWidth: 0, alignSelf: 'stretch'}}
                 zIndex={3}>
                <CardSwap
                    width={600}
                    height={340}
                    ref={swap}
                    items={features}
                    autoplay={false} // user-driven; remove to keep the 4s timer
                    onChange={setActive} // index of the new front card
                    onCardClick={i => {
                        if (i === active) swap.current?.next(); // click front card => next
                    }}
                />
            </Box>
        </Box>
    );
}