#ifndef __LEDMATRIX_H
#define __LEDMATRIX_H

#include "pxt.h"

namespace pxt {

class RefMImage : public RefObject {
  public:
    ImageData *img;

    RefMImage(ImageData *d);
    void makeWritable();
    static void destroy(RefMImage *map);
    static void print(RefMImage *map);
    static void scan(RefMImage *t);
    static unsigned gcsize(RefMImage *t);
};

typedef RefMImage *MImage;

} // namespace pxt

using pxt::MImage;

enum DisplayMode_ : int {
    BlackAndWhite = 0,
    BackAndWhite = 0,
    Greyscale = 1,
};

#endif
