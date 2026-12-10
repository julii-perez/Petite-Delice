import { Directive, HostListener, Input } from '@angular/core';

@Directive({
  selector: 'img[appImageFallback]',
  standalone: true
})
export class ImageFallbackDirective {
  @Input() appImageFallback = 'assets/images/recipe-fallback.svg';

  @HostListener('error', ['$event.target'])
  onError(img: HTMLImageElement): void {
    if (img.src && !img.src.endsWith(this.appImageFallback)) {
      img.src = this.appImageFallback;
    }
  }
}
