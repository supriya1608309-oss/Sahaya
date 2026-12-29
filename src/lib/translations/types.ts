export interface HelpLine {
  name: string;
  number: string;
  desc: string;
}

export interface HowItem {
  title: string;
  text: string;
}

export interface Dict {
  tagline: string;
  heroTitle: string;
  heroSub: string;
  inputLabel: string;
  inputPlaceholder: string;
  submit: string;
  submitting: string;
  listen: string;
  stop: string;
  loadingAudio: string;
  audioError: string;
  you: string;
  sahaya: string;
  disclaimer: string;
  privacy: string;
  howTitle: string;
  howItems: HowItem[];
  supportTitle: string;
  supportNote: string;
  emergency: string;
  helplines: HelpLine[];
  examplesLabel: string;
  examples: string[];
  footer: string;
  genericError: string;
  tooLong: string;
}
