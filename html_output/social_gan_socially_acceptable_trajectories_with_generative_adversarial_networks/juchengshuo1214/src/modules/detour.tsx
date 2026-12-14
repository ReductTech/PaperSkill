import React,{useState} from 'react'
import {Road, Tabs, Slider, Hint, Clock, Person, B,G,R,P,O, fmt, Score} from './street'
import {useCoverPlayback} from '../components/CoverPlayback'
export function Detour(){const {progress}=useCoverPlayback();return <Road t={Math.min(1,progress*1.12)}/>}
