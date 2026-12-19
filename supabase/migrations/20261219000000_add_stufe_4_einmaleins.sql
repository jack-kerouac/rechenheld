-- Allow Stufe 4 (Einmaleins: multiplication with factors 1–10)
alter table rounds drop constraint if exists rounds_stufe_check;
alter table rounds add constraint rounds_stufe_check check (stufe between 1 and 4);

alter table battles drop constraint if exists battles_stufe_check;
alter table battles add constraint battles_stufe_check check (stufe between 1 and 4);
