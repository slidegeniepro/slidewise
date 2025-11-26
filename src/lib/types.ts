export type Slide = {
  slideTitle: string;
  bulletPoints: string[];
  speakerNotes?: string;
  visualSuggestion?: string;
};

export type Presentation = {
  title: string;
  slides: Slide[];
};
