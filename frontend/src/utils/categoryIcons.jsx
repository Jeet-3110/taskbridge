import {
  Zap,
  Wrench,
  Hammer,
  SprayCan,
  BookOpen,
  Cog,
  PaintRoller,
  Sprout,
  ChefHat,
  Car,
  Bug,
  Snowflake,
  WashingMachine,
  Scissors,
  Dumbbell,
  Briefcase,
} from 'lucide-react';

export const CATEGORY_ICONS = {
  'Electrician': Zap,
  'Plumber': Wrench,
  'Carpenter': Hammer,
  'Cleaner': SprayCan,
  'Tutor': BookOpen,
  'Mechanic': Cog,
  'Painter': PaintRoller,
  'Gardener': Sprout,
  'Cook': ChefHat,
  'Driver': Car,
  'Pest Control': Bug,
  'AC Repair': Snowflake,
  'Appliance Repair': WashingMachine,
  'Beauty & Salon': Scissors,
  'Fitness Trainer': Dumbbell,
  'Other': Briefcase,
};

export const getCategoryIcon = (category) => CATEGORY_ICONS[category] || Briefcase;
