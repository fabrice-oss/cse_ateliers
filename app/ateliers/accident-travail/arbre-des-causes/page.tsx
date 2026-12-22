import type { Metadata } from 'next';
import Course from './course';

export const metadata: Metadata = {
  title: 'Arbre des causes — Comprendre la méthode',
};

export default function CauseMethod() {
  return <Course />;
}
