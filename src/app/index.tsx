import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
    AccessibilityInfo,
    Animated,
    Easing,
    Image,
    Pressable,
    StyleSheet,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import PageBackground from '../components/PageBackground';
import { BLUE, BORDER, FONT, GREEN, INK, shadow } from '../components/ScreenParts';

const YELLOW = '#EFD93A';
const AnimatedPath = Animated.createAnimatedComponent(Path);

// ---------- Settings (milliseconds) ----------
const AUTO_CONTINUE_MS = 4300; // goes to Login by itself after this long
const AUTO_CONTINUE_STILL_MS = 2500; // same, when Reduce Motion is on
const ECG_DELAY_MS = 500; // when the heartbeat line starts drawing
const ECG_DRAW_MS = 1500; // how long it takes to draw
const TITLE_DELAY_MS = 900; // when "EZ Healthcare" slides in
const UNDERLINE_DELAY_MS = 1600;
const TAGLINE_DELAY_MS = 1800;

export default function IntroScreen() {
    const router = useRouter();
    const [reduceMotion, setReduceMotion] = useState(false);
    const left = useRef(false);

    const goNext = useCallback(() => {
        if (left.current) {
            return;
        }
        left.current = true;
        router.replace('/login');
    }, [router]);

    useEffect(() => {
        AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
        const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
        return () => sub.remove();
    }, []);

    // Always goes to Login by itself
    useEffect(() => {
        const timer = setTimeout(
            goNext,
            reduceMotion ? AUTO_CONTINUE_STILL_MS : AUTO_CONTINUE_MS,
        );
        return () => clearTimeout(timer);
    }, [reduceMotion, goNext]);

    const logoIn = useRef(new Animated.Value(0)).current;
    const beat = useRef(new Animated.Value(0)).current;
    const ecg = useRef(new Animated.Value(340)).current;
    const titleIn = useRef(new Animated.Value(0)).current;
    const underline = useRef(new Animated.Value(0)).current;
    const tagIn = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (reduceMotion) {
            logoIn.setValue(1);
            ecg.setValue(0);
            titleIn.setValue(1);
            underline.setValue(1);
            tagIn.setValue(1);
            return;
        }

        const fade = (v: Animated.Value, delay: number, native = true) =>
            Animated.timing(v, {
                toValue: 1,
                duration: 700,
                delay,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: native,
            });

        const entrance = Animated.parallel([
            Animated.spring(logoIn, {
                toValue: 1,
                friction: 5,
                tension: 50,
                useNativeDriver: true,
            }),
            Animated.timing(ecg, {
                toValue: 0,
                duration: ECG_DRAW_MS,
                delay: ECG_DELAY_MS,
                easing: Easing.inOut(Easing.cubic),
                useNativeDriver: false, // SVG props can't use the native driver
            }),
            fade(titleIn, TITLE_DELAY_MS),
            fade(underline, UNDERLINE_DELAY_MS, false), // width can't use the native driver
            fade(tagIn, TAGLINE_DELAY_MS),
        ]);

        // Gentle heartbeat on the logo
        const heart = Animated.loop(
            Animated.sequence([
                Animated.delay(1000),
                Animated.timing(beat, { toValue: 1, duration: 140, useNativeDriver: true }),
                Animated.timing(beat, { toValue: 0, duration: 200, useNativeDriver: true }),
                Animated.timing(beat, { toValue: 0.6, duration: 120, useNativeDriver: true }),
                Animated.timing(beat, { toValue: 0, duration: 260, useNativeDriver: true }),
            ]),
        );

        entrance.start();
        heart.start();
        return () => {
            entrance.stop();
            heart.stop();
        };
    }, [reduceMotion, logoIn, beat, ecg, titleIn, underline, tagIn]);

    return (
        <PageBackground>
            <SafeAreaView style={styles.screen}>
                {/* Tap anywhere to skip */}
                <Pressable
                    style={styles.tapArea}
                    onPress={goNext}
                    accessible={false}
                    importantForAccessibility="no"
                >
                    <View style={styles.content}>
                        {/* Logo */}
                        <Animated.View
                            style={{
                                opacity: logoIn,
                                transform: [
                                    {
                                        scale: Animated.multiply(
                                            logoIn.interpolate({
                                                inputRange: [0, 1],
                                                outputRange: [0.4, 1],
                                            }),
                                            beat.interpolate({
                                                inputRange: [0, 1],
                                                outputRange: [1, 1.08],
                                            }),
                                        ),
                                    },
                                ],
                            }}
                        >
                            <Image
                                source={require('../../assets/images/ez-logo.png')}
                                style={styles.logo}
                                resizeMode="contain"
                                accessibilityLabel="EZ Healthcare"
                            />
                        </Animated.View>

                        {/* Heartbeat line draws itself */}
                        <Svg width={300} height={54} viewBox="0 0 260 50" pointerEvents="none">
                            <Path
                                d="M0 25 H70 L82 25 L92 5 L106 45 L118 15 L126 25 H260"
                                stroke={BORDER}
                                strokeWidth={2}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                fill="none"
                                opacity={0.5}
                            />
                            <AnimatedPath
                                d="M0 25 H70 L82 25 L92 5 L106 45 L118 15 L126 25 H260"
                                stroke={GREEN}
                                strokeWidth={3.5}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                fill="none"
                                strokeDasharray="340 340"
                                strokeDashoffset={ecg}
                            />
                        </Svg>

                        {/* Title card */}
                        <View style={styles.titleShadow}>
                            <LinearGradient colors={['#FFFFFF', '#F3F7F4']} style={styles.titleCard}>
                                <View
                                    style={styles.titleRow}
                                    accessible
                                    accessibilityRole="header"
                                    accessibilityLabel="EZ Healthcare"
                                >
                                    <Animated.Text
                                        style={[
                                            styles.titleEz,
                                            {
                                                opacity: titleIn,
                                                transform: [
                                                    {
                                                        translateX: titleIn.interpolate({
                                                            inputRange: [0, 1],
                                                            outputRange: [-50, 0],
                                                        }),
                                                    },
                                                ],
                                            },
                                        ]}
                                    >
                                        EZ
                                    </Animated.Text>
                                    <Animated.Text
                                        style={[
                                            styles.titleRest,
                                            {
                                                opacity: titleIn,
                                                transform: [
                                                    {
                                                        translateX: titleIn.interpolate({
                                                            inputRange: [0, 1],
                                                            outputRange: [50, 0],
                                                        }),
                                                    },
                                                ],
                                            },
                                        ]}
                                    >
                                        {' '}Healthcare
                                    </Animated.Text>
                                </View>

                                <Animated.View
                                    style={{
                                        width: underline.interpolate({
                                            inputRange: [0, 1],
                                            outputRange: [0, 140],
                                        }),
                                        height: 5,
                                        borderRadius: 3,
                                        overflow: 'hidden',
                                    }}
                                >
                                    <LinearGradient
                                        colors={[BLUE, GREEN, YELLOW]}
                                        start={{ x: 0, y: 0.5 }}
                                        end={{ x: 1, y: 0.5 }}
                                        style={StyleSheet.absoluteFill}
                                    />
                                </Animated.View>

                                <Animated.Text
                                    style={[
                                        styles.tagline,
                                        {
                                            opacity: tagIn,
                                            transform: [
                                                {
                                                    translateY: tagIn.interpolate({
                                                        inputRange: [0, 1],
                                                        outputRange: [14, 0],
                                                    }),
                                                },
                                            ],
                                        },
                                    ]}
                                >
                                    Your health, made simple.
                                </Animated.Text>
                            </LinearGradient>
                        </View>
                    </View>
                </Pressable>
            </SafeAreaView>
        </PageBackground>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1 },
    tapArea: { flex: 1 },
    content: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 20,
        gap: 14,
        width: '100%',
        maxWidth: 540,
        alignSelf: 'center',
    },
    logo: { width: 170, height: 170 },

    titleShadow: {
        alignSelf: 'stretch',
        borderRadius: 24,
        backgroundColor: '#F7F8F3',
        ...shadow,
    },
    titleCard: {
        alignItems: 'center',
        gap: 10,
        paddingVertical: 20,
        paddingHorizontal: 16,
        borderRadius: 24,
        borderWidth: 1.5,
        borderColor: BORDER,
        overflow: 'hidden',
    },
    titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
    titleEz: {
        fontFamily: FONT,
        fontSize: 40,
        fontWeight: '800',
        color: GREEN,
    },
    titleRest: {
        fontFamily: FONT,
        fontSize: 40,
        fontWeight: '800',
        color: INK,
    },
    tagline: {
        fontFamily: FONT,
        fontSize: 20,
        color: '#2E3A42',
        textAlign: 'center',
    },
});