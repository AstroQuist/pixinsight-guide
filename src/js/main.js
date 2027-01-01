// Starter appen.
import './grundlag.js';
import {data, favIds} from './katalogdata.js';
import {baseName, menuFor, related} from './opslag.js';
import {packLinks, packs} from '../data/tilfoejelser.js';
import {captures, motifs, phases, startsAt, stepsFor, toolsets, tracks} from '../data/forloeb.js';
import {objectGuides} from '../data/objektguider.js';
import {news, newsAreas} from '../data/nyheder.js';
import {examples} from '../data/eksempler.js';
import {badge, trail, workflow} from './trin.js';
import {store} from './billeder.js';
import {gear} from './udstyr.js';
import {go, render, start} from './visning.js';

start();
// Kun til testene og til fejlsøgning i browserens konsol.
window.PixGuide={data,favIds,baseName,menuFor,related,packs,packLinks,captures,motifs,phases,startsAt,stepsFor,toolsets,tracks,objectGuides,news,newsAreas,examples,badge,trail,workflow,go,render,store,gear};
