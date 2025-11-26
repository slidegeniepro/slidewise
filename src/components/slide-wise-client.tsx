"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import Image from "next/image";

import { generatePresentationAction } from "@/app/actions";
import { exportToPptx } from "@/lib/pptx-exporter";
import type { Presentation, Slide } from "@/lib/types";
import { PlaceHolderImages } from "@/lib/placeholder-images";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi
} from "@/components/ui/carousel"
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Download, Wand2, FileText, Bot, Image as ImageIcon } from "lucide-react";
import React from "react";

const formSchema = z.object({
  topic: z.string().min(10, "Please provide a more detailed topic (min. 10 characters)."),
  style: z.string().default("professional"),
  includeSpeakerNotes: z.boolean().default(true),
});

export function SlideWiseClient() {
  const [isPending, startTransition] = useTransition();
  const [presentation, setPresentation] = useState<Presentation | null>(null);
  const { toast } = useToast();
  const [carouselApi, setCarouselApi] = React.useState<CarouselApi>()
  const [currentSlide, setCurrentSlide] = React.useState(0)

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      topic: "",
      style: "professional",
      includeSpeakerNotes: true,
    },
  });

  React.useEffect(() => {
    if (!carouselApi) return
    setCurrentSlide(carouselApi.selectedScrollSnap())
    carouselApi.on("select", () => {
      setCurrentSlide(carouselApi.selectedScrollSnap())
    })
  }, [carouselApi])

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    startTransition(async () => {
      setPresentation(null);
      const result = await generatePresentationAction(values);
      if (result.error) {
        toast({
          variant: "destructive",
          title: "Generation Failed",
          description: result.error,
        });
      } else if (result.data) {
        setPresentation(result.data);
        toast({
          title: "Presentation Generated!",
          description: "Your presentation is ready to be reviewed and exported.",
        });
      }
    });
  };

  const handlePresentationUpdate = (updatedPresentation: Presentation) => {
    setPresentation(updatedPresentation);
  };
  
  const handleSlideUpdate = (slideIndex: number, updatedSlide: Partial<Slide>) => {
    if (!presentation) return;
    const newSlides = [...presentation.slides];
    newSlides[slideIndex] = { ...newSlides[slideIndex], ...updatedSlide };
    handlePresentationUpdate({ ...presentation, slides: newSlides });
  };
  
  const handleTitleUpdate = (newTitle: string) => {
    if (!presentation) return;
    handlePresentationUpdate({ ...presentation, title: newTitle });
  };

  return (
    <div className="container mx-auto py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
      <div className="lg:col-span-4 xl:col-span-3">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline flex items-center gap-2">
              <Wand2 className="text-primary" />
              Create Presentation
            </CardTitle>
            <CardDescription>
              Describe your topic and let AI do the magic.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="topic"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Topic</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="e.g., 'The Future of Renewable Energy'"
                          rows={4}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="style"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Style</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a presentation style" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="professional">Professional</SelectItem>
                          <SelectItem value="creative">Creative</SelectItem>
                          <SelectItem value="minimalistic">Minimalistic</SelectItem>
                          <SelectItem value="academic">Academic</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="includeSpeakerNotes"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                      <div className="space-y-0.5">
                        <FormLabel>Speaker Notes</FormLabel>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <Button type="submit" disabled={isPending} className="w-full bg-accent hover:bg-accent/90">
                  {isPending ? "Generating..." : "Generate Slides"}
                  <Wand2 className="ml-2 h-4 w-4" />
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>

      <div className="lg:col-span-8 xl:col-span-9">
        {isPending && <PresentationSkeleton />}
        {!isPending && !presentation && <Placeholder />}
        {!isPending && presentation && (
          <Card className="overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between bg-muted/50">
                <div className="flex-1 min-w-0">
                    <Input
                        value={presentation.title}
                        onChange={(e) => handleTitleUpdate(e.target.value)}
                        className="text-lg font-bold font-headline border-0 shadow-none focus-visible:ring-0 p-0 h-auto bg-transparent"
                    />
                    <p className="text-sm text-muted-foreground">
                        {`Slide ${currentSlide + 1} of ${presentation.slides.length + 1}`}
                    </p>
                </div>
              <Button onClick={() => exportToPptx(presentation)} size="sm">
                <Download className="mr-2 h-4 w-4" />
                Export PPTX
              </Button>
            </CardHeader>
            <CardContent className="p-0">
                <Carousel setApi={setCarouselApi} className="w-full">
                    <CarouselContent>
                         <CarouselItem key="title-slide">
                            <div className="p-6 md:p-12 aspect-[16/9] flex flex-col items-center justify-center text-center bg-card">
                                <Textarea
                                value={presentation.title}
                                onChange={(e) => handleTitleUpdate(e.target.value)}
                                className="text-4xl md:text-5xl font-extrabold font-headline tracking-tighter w-full max-w-2xl text-center p-2 h-auto resize-none border-0 shadow-none focus-visible:ring-2"
                                />
                                <p className="mt-4 text-muted-foreground">Generated by SlideWise</p>
                            </div>
                        </CarouselItem>

                        {presentation.slides.map((slide, index) => {
                            const image = PlaceHolderImages[index % PlaceHolderImages.length];
                            return (
                            <CarouselItem key={index}>
                                <div className="p-6 md:p-8 aspect-[16/9] grid grid-cols-2 gap-8">
                                    <div className="flex flex-col gap-4">
                                        <Textarea
                                            value={slide.slideTitle}
                                            onChange={(e) => handleSlideUpdate(index, { slideTitle: e.target.value })}
                                            className="text-2xl font-bold font-headline resize-none border-0 shadow-none focus-visible:ring-1 p-2 h-auto"
                                        />
                                        <Textarea
                                            value={slide.bulletPoints.join("\n")}
                                            onChange={(e) => handleSlideUpdate(index, { bulletPoints: e.target.value.split("\n") })}
                                            className="text-base flex-1 resize-none border-0 shadow-none focus-visible:ring-1 p-2"
                                            placeholder="Bullet points"
                                        />
                                        {slide.speakerNotes && (
                                            <Textarea
                                                value={slide.speakerNotes}
                                                onChange={(e) => handleSlideUpdate(index, { speakerNotes: e.target.value })}
                                                className="text-sm text-muted-foreground bg-muted/50 flex-1 resize-none border-0 shadow-none focus-visible:ring-1 p-2"
                                                placeholder="Speaker notes"
                                            />
                                        )}
                                    </div>
                                    <div className="flex flex-col items-center justify-center bg-muted/30 rounded-lg p-4">
                                        {image && (
                                          <Image 
                                            src={image.imageUrl} 
                                            alt={image.description}
                                            width={1024}
                                            height={768}
                                            className="rounded-md object-cover aspect-video"
                                            data-ai-hint={image.imageHint}
                                          />
                                        )}
                                        <p className="text-xs text-muted-foreground mt-2 text-center">Visual Suggestion: {slide.visualSuggestion || "General concept"}</p>
                                    </div>
                                </div>
                            </CarouselItem>
                            )
                        })}
                    </CarouselContent>
                    <CarouselPrevious className="ml-16" />
                    <CarouselNext className="mr-16" />
                </Carousel>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

function Placeholder() {
  return (
    <Card className="flex flex-col items-center justify-center aspect-video border-2 border-dashed">
      <div className="text-center">
        <div className="mx-auto w-fit rounded-full bg-primary/10 p-4">
            <Bot size={40} className="text-primary" />
        </div>
        <h2 className="mt-6 text-2xl font-bold font-headline">Welcome to SlideWise</h2>
        <p className="mt-2 text-muted-foreground">
          Your AI presentation assistant is ready.
        </p>
        <p className="text-muted-foreground">
          Fill out the form to generate your slides.
        </p>
      </div>
    </Card>
  );
}

function PresentationSkeleton() {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between bg-muted/50">
        <div className="space-y-2">
          <Skeleton className="h-6 w-80" />
          <Skeleton className="h-4 w-40" />
        </div>
        <Skeleton className="h-9 w-32" />
      </CardHeader>
      <CardContent className="p-8">
        <div className="grid grid-cols-2 gap-8">
            <div className="space-y-4">
                <Skeleton className="h-8 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-full" />
            </div>
            <Skeleton className="w-full aspect-video" />
        </div>
      </CardContent>
    </Card>
  );
}
