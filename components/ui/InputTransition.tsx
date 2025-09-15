import { Animated } from 'react-native';
import { useRef, useEffect, useState } from 'react';
import InputAI from '@/app/inputAI';
import InputDefault from '@/app/inputDefault';

const InputTransition = () => {
	const [visibleComponent, setVisibleComponent] = useState<'AI' | 'Default'>(
		useAI ? 'AI' : 'Default'
	);
	const opacity = useRef(new Animated.Value(1)).current;

	useEffect(() => {
		// Fade out current
		Animated.timing(opacity, {
			toValue: 0,
			duration: 300,
			useNativeDriver: true,
		}).start(() => {
			// Switch component
			setVisibleComponent(useAI ? 'AI' : 'Default');

			// Fade in new
			Animated.timing(opacity, {
				toValue: 1,
				duration: 300,
				useNativeDriver: true,
			}).start();
		});
	}, [useAI]);

	return (
		<Animated.View style={{ opacity }}>
			{visibleComponent === 'AI' ? <InputAI /> : <InputDefault />}
		</Animated.View>
	);
};
